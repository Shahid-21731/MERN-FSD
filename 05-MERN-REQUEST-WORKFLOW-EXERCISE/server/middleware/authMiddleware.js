const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies && req.cookies.token;
  if (!token) throw new AppError(401, "Not authorized, please login");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") throw new AppError(401, "Token expired, please login again");
    throw new AppError(401, "Invalid token");
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError(401, "User no longer exists");
  req.user = user;
  next();
});

const authorizeRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return next(new AppError(403, `Access denied: ${role} role required`));
  }
  next();
};

module.exports = { protect, authorizeRole };
