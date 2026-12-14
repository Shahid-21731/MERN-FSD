
const Request = require("../model/requestSchema");

const createRequest = async (data) => {
  return await Request.create(data);
};

const getMyRequests = async (userId) => {
  return await Request.find({ user: userId });
};

const getAllRequests = async () => {
  return await Request.find()
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const getRequestById = async (id) => {
  return await Request.findById(id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const updateRequest = async (request, data) => {
  Object.assign(request, data);
  return await request.save();
};

const deleteUserRequests = async (userId) => {
  return await Request.deleteMany({ user: userId });
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  deleteUserRequests
};
