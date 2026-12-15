const users = require("../service/userServices");

async function getAllUsers(req, res) {
    const data = await users.getAllUsers();
    res.json({ success: true, message: "Users fetched successfully", count: data.length, data });
}

async function getAUser(req, res) {
    const data = await users.getAUser(req.params.id);
    res.json({ success: true, message: "User fetched successfully", data });
}

async function getRequests(req, res) {
    const data = await users.getRequests(req.params.id);
    res.json({ success: true, message: "Requests fetched successfully", count: data.length, data });
}

async function deleteUser(req, res) {
    const deletedRequests = await users.deleteUser(req.params.id);
    res.json({ success: true, message: "User and their requests deleted successfully", deletedRequests });
}

module.exports = { getAllUsers, getAUser, getRequests, deleteUser };
