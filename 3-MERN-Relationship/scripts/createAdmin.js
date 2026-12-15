require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

async function createAdmin() {
    const required = ["MONGO_URI", "ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PASSWORD", "ADMIN_AGE"];
    const missing = required.filter(key => !process.env[key]);
    if (missing.length) throw new Error("Missing environment variables: " + missing.join(", "));

    await connectDB();
    const existing = await User.findOne({ role: "ADMIN" });
    if (existing) {
        console.log("An ADMIN already exists: " + existing.email);
        return;
    }

    const admin = await User.create({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        age: Number(process.env.ADMIN_AGE),
        role: "ADMIN"
    });
    console.log("Admin created successfully: " + admin.email);
}

createAdmin().catch(error => {
    if (error.code === 11000) console.error("Email already exists. Use another ADMIN_EMAIL.");
    else if (error.name === "ValidationError") {
        for (const issue of Object.values(error.errors)) console.error(issue.message);
    } else console.error(error.message);
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
