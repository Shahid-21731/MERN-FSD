const service = require("../service/requestServices");
const asyncHandler = require("../utils/asyncHandler");

const list = (res, data) =>
  res.status(200).json({ success: true, message: "Requests fetched successfully", count: data.length, data });
const ok = (res, status, message, data) => res.status(status).json({ success: true, message, data });

exports.create = asyncHandler(async (req, res) =>
  ok(res, 201, "Draft created successfully", await service.create(req.user, req.body || {})));
exports.my = asyncHandler(async (req, res) => list(res, await service.listMine(req.user)));
exports.all = asyncHandler(async (req, res) => list(res, await service.listAll()));
exports.getOne = asyncHandler(async (req, res) =>
  ok(res, 200, "Request fetched successfully", await service.getOne(req.params.id, req.user)));
exports.edit = asyncHandler(async (req, res) =>
  ok(res, 200, "Draft updated successfully", await service.edit(req.params.id, req.user, req.body || {})));
exports.submit = asyncHandler(async (req, res) =>
  ok(res, 200, "Request submitted successfully", await service.submit(req.params.id, req.user)));
exports.discard = asyncHandler(async (req, res) =>
  ok(res, 200, "Draft discarded successfully", await service.discard(req.params.id, req.user)));
exports.cancel = asyncHandler(async (req, res) =>
  ok(res, 200, "Request cancelled successfully", await service.cancel(req.params.id, req.user)));
exports.decide = asyncHandler(async (req, res) => {
  const data = await service.decide(req.params.id, req.user, req.body || {});
  ok(res, 200, `Request ${data.status === "APPROVED" ? "approved" : "rejected"} successfully`, data);
});
