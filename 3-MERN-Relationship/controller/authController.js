const auth = require("../service/authServices");
const generateToken = require("../utils/generateToken");
const jwt = require("jsonwebtoken");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
};

async function register(req, res) {
    const data = await auth.register(req.body);
    res.status(201).json({ success: true, message: "User registered successfully", data });
}

async function login(req, res) {
    const data = await auth.login(req.body);
    const token = generateToken(data.id);
    const { exp, iat } = jwt.decode(token);
    res.cookie("token", token, { ...cookieOptions, maxAge: (exp - iat) * 1000 });
    res.json({ success: true, message: "Login successful", data });
}

function logout(req, res) {
    res.clearCookie("token", cookieOptions);
    res.json({ success: true, message: "Logged out successfully" });
}

function me(req, res) {
    res.json({ success: true, data: req.user });
}

module.exports = { register, login, logout, me };
