
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");


const getAllUsers = async () => {
  return await User.find().select("-password");
};

const getUserById = async (id) => {
  return await User.findById(id).select("-password");
};

const getUserRequests = async (userId) => {
  return await Request.find({ user: userId })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const deleteUser = async (id) => {
  const deletedRequests = await Request.deleteMany({
    user: id
  });

  await User.findByIdAndDelete(id);

  return deletedRequests.deletedCount;
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserRequests,
  deleteUser
};
