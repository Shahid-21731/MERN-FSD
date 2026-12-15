const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const { isObjectIdOrHexString } = require("mongoose");

async function protect(req, res, next) {
    const token = req.cookies.token;
    if (!token) throw { status: 401, message: "Not authorized, please login" };

    const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!isObjectIdOrHexString(id)) throw { status: 401, message: "Invalid token" };
    req.user = await User.findById(id);
    if (!req.user) throw { status: 401, message: "User no longer exists" };
    next();
}

function authorizeRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            throw { status: 403, message: "Access denied: " + roles.join(" or ") + " role required" };
        }
        next();
    };
}

module.exports = { protect, authorizeRoles };
