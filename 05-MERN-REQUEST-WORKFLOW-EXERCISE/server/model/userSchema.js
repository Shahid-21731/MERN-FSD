const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email is invalid"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      validate: {
        // runs on the plain password, before the pre("save") hook hashes it
        validator: (v) => v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /[^A-Za-z0-9]/.test(v),
        message: "Password must be at least 8 characters with an uppercase letter, a lowercase letter and a special character",
      },
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [18, "Age must be 18 or above"],
      validate: { validator: Number.isInteger, message: "Age must be a whole number" },
    },
    role: {
      type: String,
      enum: { values: ["USER", "ADMIN"], message: "Role must be USER or ADMIN" },
      default: "USER",
    },
  },
  { timestamps: true, versionKey: false }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Export the model directly (CommonJS) so scripts/createAdmin.js can use it.
module.exports = mongoose.model("User", userSchema);
