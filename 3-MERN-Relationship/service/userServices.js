const User = require("../model/userSchema");
const Request = require("../model/requestSchema");
const requests = require("./requestServices");

function getAllUsers() {
    return User.find();
}

async function getAUser(id) {
    const user = await User.findById(id);
    if (!user) throw { status: 404, message: "User not found" };
    return user;
}

async function getRequests(id) {
    const user = await getAUser(id);
    return requests.listForUser(user._id);
}

async function deleteUser(id) {
    const user = await getAUser(id);
    if (user.role === "ADMIN") throw { status: 403, message: "ADMIN account cannot be deleted" };

    await user.deleteOne();
    const result = await Request.deleteMany({ user: user._id });
    return result.deletedCount;
}

module.exports = { getAllUsers, getAUser, getRequests, deleteUser };
