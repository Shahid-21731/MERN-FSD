const mongoose =require("mongoose");
const Request=request("../model/requestSchema");
const {
    createRequest: createRequestService,
    getMyRequests:getMyRequestsService,
    getAllRequests: getAllRequestsService,
    getRequestById:getRequestByIdService,
    updateRequest:updateRequestService

}=require("../service/requestServices");

const editableFields=[
    "loantype",
    "amount",
    "tenureMonths",
    "purpose"
];

const validateId=(id,res)=>{
    if (!mongoose.Types.ObjectId.isValid(id)){
        res.status(400).json({
            success:false,
            message:"Invalid request id"
        });
        return false;
  }
  return true;
};

const checkPending = (request, res) => {
  if (request.status !== "PENDING") {
    res.status(409).json({
      success: false,
      message: `Request is already ${request.status} and cannot be changed`
    });
    return false;
  }
  return true;
};


const createRequest = async (req, res, next) => {
  try {
    const { loanType, amount, tenureMonths, purpose } = req.body;

    const request = await createRequestService({
      loanType,
      amount,
      tenureMonths,
      purpose,
      user: req.user._id
    });

    res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};


const getMyRequests = async (req, res, next) => {
  try {
    const requests = await getMyRequestsService(req.user._id);

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await getAllRequestsService();

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};


const getRequestById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateId(id, res)) return;

    const request = await getRequestByIdService(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (
      req.user.role === "USER" &&
      !request.user._id.equals(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied: you can only access your own requests"
      });
    }

    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};


const editRequest = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateId(id, res)) return;

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!request.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Access denied: only the owner can edit or cancel this request"
      });
    }

    if (!checkPending(request, res)) return;

    const keys = Object.keys(req.body);

    if (keys.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided to update"
      });
    }

    if (keys.some(key => !editableFields.includes(key))) {
      return res.status(400).json({
        success: false,
        message: "Only loanType, amount, tenureMonths and purpose can be edited"
      });
    }

    const updatedRequest = await updateRequestService(
      request,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: updatedRequest
    });
  } catch (error) {
    next(error);
  }
};


const cancelRequest = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateId(id, res)) return;

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!request.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Access denied: only the owner can edit or cancel this request"
      });
    }

    if (!checkPending(request, res)) return;

    request.status = "CANCELLED";
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};


const updateRequestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    if (!validateId(id, res)) return;

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!checkPending(request, res)) return;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED"
      });
    }

    if (status === "REJECTED" && !remarks?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Remarks are required when rejecting a request"
      });
    }

    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.remarks = remarks?.trim() || "";

    await request.save();

    res.status(200).json({
      success: true,
      message: status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editRequest,
  cancelRequest,
  updateRequestStatus
};
