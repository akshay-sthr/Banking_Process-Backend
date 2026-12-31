const mongoose = require("mongoose");

const tokenblackListSchema = new mongoose.Schema(
    {
        token: {
            type: String,
            required: [true, "Token is required for blacklisting"],
            unique: [true, "Token must be unique"],
        },
    },
    { timestamps: true },
);

tokenblackListSchema.index(
    { createdAt: 1 },
    { expireAfterSeconds: 60 * 60 * 24 * 3 },
); // expire after 3 days

const tokenblackListModel = mongoose.model(
    "tokenblacklist",
    tokenblackListSchema,
);

module.exports = tokenblackListModel;
