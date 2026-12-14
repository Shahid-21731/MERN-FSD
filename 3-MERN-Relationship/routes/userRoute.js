
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const {
  getAllUsers,
  getUserById,
  getUserRequests,
  deleteUser
} = require("../controller/userController");

// All routes are ADMIN only

router.get(
  "/",
  protect,
  authorizeRoles("ADMIN"),
  getAllUsers
);

// IMPORTANT: Keep /:id/requests before /:id
router.get(
  "/:id/requests",
  protect,
  authorizeRoles("ADMIN"),
  getUserRequests
);

router.get(
  "/:id",
  protect,
  authorizeRoles("ADMIN"),
  getUserById
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("ADMIN"),
  deleteUser
);

module.exports = router;
