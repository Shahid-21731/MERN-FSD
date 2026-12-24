const jwt = require("jsonwebtoken");

// The JWT holds only the user id.
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
});

const setTokenCookie = (res, token) =>
  res.cookie("token", token, { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 });

const clearTokenCookie = (res) => res.clearCookie("token", cookieOptions());

module.exports = { signToken, setTokenCookie, clearTokenCookie };
