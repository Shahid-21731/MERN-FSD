module.exports = function errorMiddleware(err, req, res, next) {
    function send(status, message, errors) {
        return res.status(status).json({ success: false, message, errors });
    }

    if (err.name === "ValidationError") {
        return send(400, "Validation failed", Object.values(err.errors).map(e => e.message));
    }
    if (err.code === 11000) return send(409, "Email already exists");
    if (err.name === "CastError") {
        if (err.path === "_id") return send(400, "Invalid user id");
        return send(400, "Validation failed", ["Invalid " + err.path]);
    }
    if (err.name === "TokenExpiredError") return send(401, "Token expired, please login again");
    if (err.name === "JsonWebTokenError" || err.name === "NotBeforeError") {
        return send(401, "Invalid token");
    }
    if (err.type === "entity.parse.failed") return send(400, "Invalid JSON");
    if (err.status >= 400 && err.status < 500) return send(err.status, err.message);
    return send(500, "Internal server error");
};
