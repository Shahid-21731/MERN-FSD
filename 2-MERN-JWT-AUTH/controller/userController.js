const userServices = require("../service/userServices");
const httpError = require("../utils/httpError");

const getUsers = async (req, res, next) => {
  try {
    const users = await userServices.getAllUsers();
    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await userServices.getUserById(req.params.id);
    res.status(200).json({ success: true, message: "User fetched successfully", data: user });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const body = req.body || {};

    if (body.role !== undefined && req.user.role !== "ADMIN") {
      throw httpError(403, "Only ADMIN can change a role");
    }

    const user = await userServices.updateUser(req.params.id, body);
    res.status(200).json({ success: true, message: "User updated successfully", data: user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await userServices.deleteUser(req.params.id);
    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUser, updateUser, deleteUser };