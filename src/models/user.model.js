const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            require: [true, "Email is required for creating a user"],
            trim: true,
            lowercase: true,
            match: [
                /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
                "Invalid Email",
            ],
            unique: [true, "Email already exists."],
        },

        name: {
            type: String,
            required: [true, "Name is required"],
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password should contains atleast 6 characters"],
            select: false,
        },
        systemUser: {
            type: Boolean,
            default: false,
            immutable: true,
            select: false
        },
    },
    { timestamps: true },
);

//Middleware
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return
    }

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;

    return 
});

//Compare the password with database password
userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;
