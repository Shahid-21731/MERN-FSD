const User = require('../model/userSchema');

const createUser = async (userData) => {
  return await User.create(userData);
};

const fetchAllUsers = async () => {
  return await User.find().select('-password');
};

const fetchUserById = async (id) => {
  return await User.findById(id).select('-password');
};

const updateUserById = async (id, updateData) => {
  return await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true, 
  }).select('-password');
};

const deleteUserById = async (id) => {
  return await User.findByIdAndDelete(id);
};

module.exports = {
  createUser,
  fetchAllUsers,
  fetchUserById,
  updateUserById,
  deleteUserById,
};
