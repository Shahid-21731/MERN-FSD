require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = await User.findOne({ role: "ADMIN" });
    if (existing) {
      console.log("An ADMIN already exists:", existing.email);
      return;
    }
    const admin = await User.create({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      age: Number(process.env.ADMIN_AGE),
      role: "ADMIN",
    });
    console.log("ADMIN created:", admin.email, "(now remove ADMIN_PASSWORD from .env)");
  } catch (err) {
    console.error("Could not create admin:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
