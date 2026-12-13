const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const httpError = require("../utils/httpError");


const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token; // the cookie is the only accepted source
    if (!token) throw httpError(401, "Not authorized, please login");

   
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

  
    const user = await User.findById(decoded.id);
    if (!user) throw httpError(401, "User no longer exists");

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(httpError(403, `Access denied: ${roles.join(" or ")} role required`));
  }
  next();
};

const ownProfileOrAdmin = (req, res, next) => {
  const isOwner = req.user._id.toString() === req.params.id;
  if (!isOwner && req.user.role !== "ADMIN") {
    return next(httpError(403, "Access denied: you can only access your own profile"));
  }
  next();
};

module.exports = { protect, authorizeRoles, ownProfileOrAdmin };