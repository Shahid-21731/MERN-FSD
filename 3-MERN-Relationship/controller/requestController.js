const requests = require("../service/requestServices");

async function create(req, res) {
    const data = await requests.create(req.user._id, req.body);
    res.status(201).json({ success: true, message: "Request created successfully", data });
}

function sendList(res, data) {
    res.json({ success: true, message: "Requests fetched successfully", count: data.length, data });
}

async function myRequests(req, res) {
    sendList(res, await requests.listForUser(req.user._id));
}

async function listAll(req, res) {
    sendList(res, await requests.listAll());
}

async function getOne(req, res) {
    const data = await requests.getOne(req.params.id, req.user);
    res.json({ success: true, message: "Request fetched successfully", data });
}

async function edit(req, res) {
    const data = await requests.edit(req.params.id, req.user._id, req.body);
    res.json({ success: true, message: "Request updated successfully", data });
}

async function cancel(req, res) {
    const data = await requests.cancel(req.params.id, req.user._id);
    res.json({ success: true, message: "Request cancelled successfully", data });
}

async function decide(req, res) {
    const data = await requests.decide(req.params.id, req.user._id, req.body);
    const message = data.status === "APPROVED" ? "Request approved successfully" : "Request rejected successfully";
    res.json({ success: true, message, data });
}

module.exports = { create, myRequests, listAll, getOne, edit, cancel, decide };
