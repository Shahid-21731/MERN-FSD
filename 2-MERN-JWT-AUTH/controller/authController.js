const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const ONE_DAY = 24 * 60 * 60 * 1000; //


const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
});

const register = async (req, res, next) => {
  try {
    const user = await authServices.registerUser(req.body || {});
    res.status(201).json({ success: true, message: "User registered successfully", data: user });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await authServices.loginUser(req.body || {});
    const token = generateToken(user._id);

    res.cookie("token", token, { ...cookieOptions(), maxAge: ONE_DAY });
    res.status(200).json({ success: true, message: "Login successful", data: user });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

const me = (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};

module.exports = { register, login, logout, me };