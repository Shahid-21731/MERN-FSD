const mongoose = require("mongoose");
const User = require("../model/userSchema");
const httpError = require("../utils/httpError");

const UPDATABLE_FIELDS = ["name", "email", "password", "age", "role"];

const findUserOrFail = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid user id");

  const user = await User.findById(id);
  if (!user) throw httpError(404, "User not found");
  return user;
};

const getAllUsers = () => User.find();

const getUserById = (id) => findUserOrFail(id);

const updateUser = async (id, body) => {
  const user = await findUserOrFail(id);

  const fields = UPDATABLE_FIELDS.filter((field) => body[field] !== undefined);
  if (fields.length === 0) throw httpError(400, "No fields provided to update");

  fields.forEach((field) => user.set(field, body[field]));


  return user.save();
};

const deleteUser = async (id) => {
  const user = await findUserOrFail(id);
  await user.deleteOne();
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };