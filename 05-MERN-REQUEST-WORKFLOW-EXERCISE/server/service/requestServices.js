const Request = require("../model/requestSchema");
const AppError = require("../utils/AppError");

const EDITABLE = ["loanType", "amount", "tenureMonths", "purpose"];
const SAFE_USER = "name email role";
const SAFE_REVIEWER = "name email";
const NOT_DELETED = { isDeleted: { $ne: true } }; // every query includes this

const checkId = (id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new AppError(400, "Invalid request id");
};

// Steps 3 to 5 of the order of checks: valid id, exists and not discarded,
// visible to this user (an ADMIN can never see a DRAFT).
const loadVisible = async (id, user) => {
  checkId(id);
  const request = await Request.findOne({ _id: id, ...NOT_DELETED });
  if (!request) throw new AppError(404, "Request not found");
  if (user.role === "ADMIN" && request.status === "DRAFT") throw new AppError(404, "Request not found");
  return request;
};

const ensureOwner = (request, user) => {
  if (!request.user.equals(user._id)) {
    throw new AppError(403, "Access denied: only the owner can edit, submit, cancel or discard this request");
  }
};

const ensureStatus = (request, status, message) => {
  if (request.status !== status) throw new AppError(409, message);
};

exports.create = async (user, body) => {
  const data = {};
  EDITABLE.forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  data.user = user._id; // from the cookie, never from the body
  data.status = "DRAFT";
  return Request.create(data);
};

exports.listMine = (user) => Request.find({ user: user._id, ...NOT_DELETED }).sort({ createdAt: -1 });

exports.listAll = () =>
  Request.find({ status: { $ne: "DRAFT" }, ...NOT_DELETED })
    .sort({ createdAt: -1 })
    .populate("user", SAFE_USER)
    .populate("reviewedBy", SAFE_REVIEWER);

exports.getOne = async (id, user) => {
  const request = await loadVisible(id, user);
  if (user.role === "USER" && !request.user.equals(user._id)) {
    throw new AppError(403, "Access denied: you can only access your own requests");
  }
  await request.populate([
    { path: "user", select: SAFE_USER },
    { path: "reviewedBy", select: SAFE_REVIEWER },
  ]);
  return request;
};

exports.edit = async (id, user, body) => {
  const request = await loadVisible(id, user);
  ensureOwner(request, user);
  ensureStatus(request, "DRAFT", "Only DRAFT requests can be edited");
  const keys = Object.keys(body);
  if (keys.length === 0) throw new AppError(400, "No fields provided to update");
  if (keys.some((k) => !EDITABLE.includes(k))) {
    throw new AppError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  }
  keys.forEach((k) => {
    request[k] = body[k];
  });
  await request.save();
  return request;
};

exports.submit = async (id, user) => {
  const request = await loadVisible(id, user);
  ensureOwner(request, user);
  ensureStatus(request, "DRAFT", "Only DRAFT requests can be submitted");
  request.status = "PENDING";
  request.submittedAt = new Date();
  await request.save();
  return request;
};

exports.discard = async (id, user) => {
  const request = await loadVisible(id, user);
  ensureOwner(request, user);
  ensureStatus(request, "DRAFT", "Only DRAFT requests can be discarded");
  request.isDeleted = true; // soft delete: the document stays in the database
  request.deletedAt = new Date();
  await request.save();
  return request;
};

exports.cancel = async (id, user) => {
  const request = await loadVisible(id, user);
  ensureOwner(request, user);
  ensureStatus(request, "PENDING", "Only PENDING requests can be cancelled");
  request.status = "CANCELLED";
  await request.save();
  return request;
};

exports.decide = async (id, admin, body) => {
  const request = await loadVisible(id, admin);
  ensureStatus(request, "PENDING", "Only PENDING requests can be approved or rejected");
  const { status } = body;
  if (!["APPROVED", "REJECTED"].includes(status)) throw new AppError(400, "Status must be APPROVED or REJECTED");
  const remarks = typeof body.remarks === "string" ? body.remarks.trim() : "";
  if (status === "REJECTED" && !remarks) throw new AppError(400, "Remarks are required when rejecting a request");
  request.status = status;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  if (remarks) request.remarks = remarks;
  await request.save();
  return request;
};
