const service = require("../service/userServices");

// Any error goes to errorMiddleware through next(error).
exports.addUser = async (req, res, next) => {
  try {
    const data = await service.addUser(req.body || {});
    res.status(201).json({ success: true, message: "User created successfully", data });
  } catch (err) {
    next(err);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const data = await service.getAllUsers();
    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

exports.getAUser = async (req, res, next) => {
  try {
    const data = await service.getAUser(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const data = await service.updateUser(req.params.id, req.body || {});
    res.status(200).json({ success: true, message: "User updated successfully", data });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    await service.deleteUser(req.params.id);
    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    next(err);
  }
};
