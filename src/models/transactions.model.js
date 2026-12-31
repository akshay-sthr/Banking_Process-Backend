const mongoose = require("mongoose");

const transactionsSchema = new mongoose.Schema(
    {
        fromAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "account",
            required: [
                true,
                "Transaction must be associated with a from account ",
            ],
            index: true,
        },
        toAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "account",
            required: [
                true,
                "Transaction must be associated with a to account ",
            ],
            index: true,
        },
        status: {
            type: String,
            enum: {
                values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
                message:
                    "Status can be either PENDING, COMPLETED, FAILED or REVERSED",
            },
            default: "PENDING",
        },
        amount: {
            type: Number,
            required: [true, "Amount required for a transactions"],
            min: [0, "amount cannot be negative"],
        },
        idempotencyKey: {
            type: String,
            required: [true, "Idempotency key is required for a transaction"],
            unique: [true, "Idempotency key must be unique"],
            index: true,
        },
    },
    { timestamps: true },
);

const transactionsModel = mongoose.model("transactions", transactionsSchema);

module.exports = transactionsModel;
