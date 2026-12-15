const { Schema, model } = require("mongoose");

const amountError = "Amount must be between 10,000 and 10,000,000";

const requestSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    loanType: {
        type: String,
        required: true,
        enum: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"]
    },
    amount: {
        type: Number,
        required: true,
        min: [10000, amountError],
        max: [10000000, amountError],
        validate: [Number.isInteger, "Amount must be a whole number"]
    },
    tenureMonths: {
        type: Number,
        required: true,
        min: 6,
        max: 360,
        validate: [Number.isInteger, "Tenure must be a whole number of months"]
    },
    purpose: { type: String, required: true, trim: true, minlength: 10, maxlength: 200 },
    status: {
        type: String,
        enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
        default: "PENDING"
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
    remarks: {
        type: String,
        trim: true,
        maxlength: 300,
        required() {
            return this.get("status") === "REJECTED";
        }
    }
}, { timestamps: true, versionKey: false });

module.exports = model("Request", requestSchema);
