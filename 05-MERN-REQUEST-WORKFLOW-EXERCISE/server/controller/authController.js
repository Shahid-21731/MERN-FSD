const authService = require("../service/authServices");
const asyncHandler = require("../utils/asyncHandler");
const { signToken, setTokenCookie, clearTokenCookie } = require("../utils/generateToken");

exports.register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body || {});
  res.status(201).json({ success: true, message: "User registered successfully", data: user });
});

exports.login = asyncHandler(async (req, res) => {
  const user = await authService.login(req.body || {});
  setTokenCookie(res, signToken(user._id));
  res.status(200).json({ success: true, message: "Login successful", data: authService.clean(user) });
});

exports.logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

exports.me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: "Profile fetched successfully", data: authService.clean(req.user) });
});
