const { isObjectIdOrHexString } = require("mongoose");
const Request = require("../model/requestSchema");

const editable = ["loanType", "amount", "tenureMonths", "purpose"];

function create(user, { loanType, amount, tenureMonths, purpose } = {}) {
    return Request.create({ user, loanType, amount, tenureMonths, purpose });
}

function listForUser(user) {
    return Request.find({ user });
}

function listAll() {
    return Request.find().populate("user", "name email role");
}

async function findRequest(id) {
    if (!isObjectIdOrHexString(id)) throw { status: 400, message: "Invalid request id" };
    const request = await Request.findById(id);
    if (!request) throw { status: 404, message: "Request not found" };
    return request;
}

async function getOne(id, user) {
    const request = await findRequest(id);
    if (user.role !== "ADMIN" && !request.user.equals(user._id)) {
        throw { status: 403, message: "Access denied: you can only access your own requests" };
    }
    return request.populate([
        { path: "user", select: "name email role" },
        { path: "reviewedBy", select: "name email" }
    ]);
}

function locked(status) {
    return { status: 409, message: "Request is already " + status + " and cannot be changed" };
}

async function checkPending(id, ownerId) {
    const request = await findRequest(id);
    if (ownerId && !request.user.equals(ownerId)) {
        throw { status: 403, message: "Access denied: only the owner can edit or cancel this request" };
    }
    if (request.status !== "PENDING") throw locked(request.status);
}

async function updatePending(id, changes) {
    const updated = await Request.findOneAndUpdate(
        { _id: id, status: "PENDING" },
        { $set: changes },
        { returnDocument: "after", runValidators: true }
    );
    if (!updated) throw locked((await findRequest(id)).status);
    return updated;
}

async function edit(id, ownerId, body = {}) {
    await checkPending(id, ownerId);
    const keys = Object.keys(body);
    if (!keys.length) throw { status: 400, message: "No fields provided to update" };
    if (keys.some(key => !editable.includes(key))) {
        throw { status: 400, message: "Only loanType, amount, tenureMonths and purpose can be edited" };
    }
    return updatePending(id, body);
}

async function cancel(id, ownerId) {
    await checkPending(id, ownerId);
    return updatePending(id, { status: "CANCELLED" });
}

async function decide(id, reviewedBy, { status, remarks } = {}) {
    await checkPending(id);
    if (!["APPROVED", "REJECTED"].includes(status)) {
        throw { status: 400, message: "Status must be APPROVED or REJECTED" };
    }
    if (status === "REJECTED" && (typeof remarks !== "string" || !remarks.trim())) {
        throw { status: 400, message: "Remarks are required when rejecting a request" };
    }
    return updatePending(id, { status, remarks, reviewedBy, reviewedAt: new Date() });
}

module.exports = { create, listForUser, listAll, getOne, edit, cancel, decide };
