const mongoose = require("mongoose");

const ledgerSchema = new mongoose.Schema(
    {
        account: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "account",
            reqiured: [true, "Ledger must be associated with an account"],
            index: true,
            immutable: true,
        },
        amount: {
            type: Number,
            required: [true, "Amount is required for a ledger entry"],
            min: [0, "Amount cannot be negative"],
            immutable: true,
        },
        transaction: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "transactions",
            required: [true, "ledger must be with a transaction"],
            index: true,
            immutable: true,
        },
        type: {
            type: String,
            enum: {
                values: ["CREDIT", "DEBIT"],
                message: "Type can be either CREDIT or DEBIT",
            },
            required: [true, "Ledger type is required"],
            immutable: true,
        },
    },
    { timestamps: true },
);


function preventLedgerModification(){
    throw new error("Ledger entries are immutable and cannot be modified or deleted")
}

ledgerSchema.pre('findOneAndUpdate', preventLedgerModification)
ledgerSchema.pre('updateOne', preventLedgerModification)
ledgerSchema.pre('deleteOne', preventLedgerModification)
ledgerSchema.pre('deleteMany', preventLedgerModification)
ledgerSchema.pre('remove', preventLedgerModification)
ledgerSchema.pre('findOneAndReplace', preventLedgerModification)
ledgerSchema.pre('findOneAndDelete', preventLedgerModification)
ledgerSchema.pre('updateMany', preventLedgerModification)

const ledgerModel = mongoose.model("Ledger", ledgerSchema);

module.exports = ledgerModel;
