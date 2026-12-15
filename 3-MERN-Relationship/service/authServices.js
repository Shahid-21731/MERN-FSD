const User = require("../model/userSchema");
const bcrypt = require("bcryptjs");

function register({ name, email, password, age } = {}) {
    return User.create({ name, email, password, age });
}

async function login({ email, password } = {}) {
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
        throw { status: 400, message: "Email and password are required" };
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) throw { status: 404, message: "User not found with this email" };
    if (!await bcrypt.compare(password, user.password)) {
        throw { status: 401, message: "Incorrect password" };
    }
    return user;
}

module.exports = { register, login };
