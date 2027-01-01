const mongoose = require("mongoose");
const accountModel = require("../models/account.model");
const transactionsModel = require("../models/transactions.model");
const ledgerModel = require("../models/ledger.model");
const userModel = require("../models/user.model");
const emailServices = require("../services/email.service");

/**
 * - Creates a new transaction
 * - The 10 step process of creating a transaction is as follows:
 * 1.  Validate the request
 * 2.  Validate the idempotency key
 * 3.  Check account status of both accounts
 * 4.  Derive sender balance from the ledger
 * 5.  Create transaction with status PENDING
 * 6.  Create DEBIT ledger entry for sender account
 * 7.  Create CREDIT ledger entry for receiver account
 * 8.  Update transaction status to COMPLETED
 * 9.  Commit MongoDB session
 * 10. Send email notification to both sender and receiver
 *
 */
async function createTransactions(req, res) {
    /**
     * 1. Validate request
     */
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message:
                "FromAccount, toAccount, amount and idempotencyKey are required",
        });
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount,
    });

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    });

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            message: "Invalid fromAccount or toAccount",
        });
    }

    /**
     * 2. Validate idempotency key
     */

    const isTransactionAlreadyExists = await transactionsModel.findOne({
        idempotencyKey: idempotencyKey,
    });

    if (isTransactionAlreadyExists) {
        if (isTransactionAlreadyExists.status === "COMPLETED") {
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: isTransactionAlreadyExists,
            });
        }

        if (isTransactionAlreadyExists.status === "PENDING") {
            return res.status(200).json({
                message: "Transaction is still processing",
            });
        }

        if (isTransactionAlreadyExists.status === "FAILED") {
            return res.status(500).json({
                message: "Transaction processing failed, please retry",
            });
        }

        if (isTransactionAlreadyExists.status === "REVERSED") {
            return res.status(500).json({
                message: "Transaction was reversed, please retry",
            });
        }
    }

    /**
     * 3. Check account status
     */

    if (
        fromUserAccount.status !== "ACTIVE" ||
        toUserAccount.status !== "ACTIVE"
    ) {
        return res.status(400).json({
            message:
                "Both fromAccount and toAccount must be ACTIVE to process transaction",
        });
    }

    /**
     * 4. Derive sender balance from ledger
     */
    const balance = await fromUserAccount.getBalance();

    if (balance < amount) {
        return res.status(400).json({
            message: `Insufficient balance. Current balance is ${balance}. Requested amount is ${amount}`,
        });
    }

    let transaction;
    try {
        /**
         * 5.  Create transaction with status PENDING
         * 6.  Create DEBIT ledger entry for sender account
         * 7.  Create CREDIT ledger entry for receiver account
         * 8.  Update transaction status to COMPLETED
         * 9.  Commit MongoDB session
         */
        const session = await mongoose.startSession();
        session.startTransaction();

        transaction = (
            await transactionsModel.create(
                [
                    {
                        fromAccount,
                        toAccount,
                        amount,
                        idempotencyKey,
                        status: "PENDING",
                    },
                ],
                { session },
            )
        )[0];

        const debitLedgerEntry = await ledgerModel.create(
            [
                {
                    account: fromAccount,
                    amount: amount,
                    transaction: transaction._id,
                    type: "DEBIT",
                },
            ],
            { session },
        );

        await (() => {
            return new Promise((resolve) => setTimeout(resolve, 15 * 1000));
        })();

        const creditLedgerEntry = await ledgerModel.create(
            [
                {
                    account: toAccount,
                    amount: amount,
                    transaction: transaction._id,
                    type: "CREDIT",
                },
            ],
            { session },
        );

        await transactionsModel.findOneAndUpdate(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session },
        );

        await session.commitTransaction();
        session.endSession();
    } catch (error) {
        return res.status(400).json({
            message:
                "Transaction is Pending due to some issue, please retry after sometime",
        });
    }
    /**
     * 10. Send email notification
     */

    await emailServices.sendTransactionEmail(
        req.user.email,
        req.user.name,
        amount,
        toAccount,
    );

    return res.status(201).json({
        message: "Transaction completed successfully",
        transaction: transaction,
    });
}

const getAllTransactions = async (req, res) => {
    const ids = await accountModel.find({ user: req.user._id }).distinct("_id");

    const transactions = await transactionsModel
        .find({
            $or: [{ fromAccount: { $in: ids } }, { toAccount: { $in: ids } }],
        })
        .sort({ createdAt: -1 });

    return res.status(200).json({ transactions });
};

async function createInitialFundsTransactions(req, res) {
    const { toAccount, amount, idempotencyKey } = req.body;

    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "toAccount, amount and idempotencyKey are required",
        });
    }

    if (typeof amount !== "number" || amount <= 0) {
        return res
            .status(400)
            .json({ message: "amount must be a positive number" });
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    });

    if (!toUserAccount) {
        return res.status(400).json({
            message: "Invalid toAccount",
        });
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id,
    });

    if (!fromUserAccount) {
        return res.status(400).json({
            message: "System user account not found",
        });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionsModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING",
    });

    const debitLedgerEntry = await ledgerModel.create(
        [
            {
                account: fromUserAccount._id,
                amount: amount,
                transaction: transaction._id,
                type: "DEBIT",
            },
        ],
        { session },
    );

    const creditLedgerEntry = await ledgerModel.create(
        [
            {
                account: toAccount,
                amount: amount,
                transaction: transaction._id,
                type: "CREDIT",
            },
        ],
        { session },
    );

    transaction.status = "COMPLETED";
    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
        message: "Initial funds transaction completed successfully",
        transaction: transaction,
    });
}

module.exports = {
    createTransactions,
    createInitialFundsTransactions,
    getAllTransactions,
};
