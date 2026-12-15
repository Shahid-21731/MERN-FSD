const { Schema, model } = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new Schema({
    name: { type: String, required: true, trim: true },
    email: {
        type: String, required: true, unique: true, lowercase: true, trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format"]
    },
    password: {
        type: String, required: true, select: false,
        minlength: [8, "Password must be at least 8 characters"],
        match: [/^(?=.*[A-Z])(?=.*[a-z])(?=.*[^a-zA-Z0-9\s])/,
            "Password must contain uppercase, lowercase and special characters"],
        cast: "Invalid password"
    },
    age: { type: Number, required: true, min: [18, "Age must be 18 or above"] },
    role: { type: String, required: true, enum: ["USER", "ADMIN"], default: "USER" }
}, {
    timestamps: true,
    versionKey: false,
    toJSON: {
        transform(doc, data) {
            delete data.password;
        }
    }
});

userSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 10);
    }
});

module.exports = model("User", userSchema);
