// Unknown routes: JSON 404
const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

// Error middleware has four parameters: (err, req, res, next)
const errorHandler = (err, req, res, next) => {
  if (err.name === "ValidationError" && err.errors) {
    const errors = Object.values(err.errors).map((e) =>
      e.name === "CastError" ? `${e.path} is invalid` : e.message
    );
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "Email already exists" });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Validation failed", errors: [`${err.path} is invalid`] });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }
  if (err.status && err.status < 500) {
    const body = { success: false, message: err.message };
    if (err.errors) body.errors = err.errors;
    return res.status(err.status).json(body);
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
};

module.exports = { notFound, errorHandler };
