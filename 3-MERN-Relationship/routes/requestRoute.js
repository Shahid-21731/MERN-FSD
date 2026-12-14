
const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editRequest,
  cancelRequest,
  updateRequestStatus
} = require("../controller/requestController");


router.post(
  "/",
  protect,
  authorizeRoles("USER"),
  createRequest
);

router.get(
  "/my",
  protect,
  authorizeRoles("USER"),
  getMyRequests
);


router.get(
  "/",
  protect,
  authorizeRoles("ADMIN"),
  getAllRequests
);


router.get(
  "/:id",
  protect,
  authorizeRoles("USER", "ADMIN"),
  getRequestById
);

router.patch(
  "/:id",
  protect,
  authorizeRoles("USER"),
  editRequest
);

router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("USER"),
  cancelRequest
);


router.patch(
  "/:id/status",
  protect,
  authorizeRoles("ADMIN"),
  updateRequestStatus
);

module.exports = router;
