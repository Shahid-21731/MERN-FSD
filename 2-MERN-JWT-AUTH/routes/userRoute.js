const express = require("express");
const { getUsers, getUser, updateUser, deleteUser } = require("../controller/userController");
const { protect, authorizeRoles, ownProfileOrAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorizeRoles("ADMIN"), getUsers);
router.get("/:id", protect, ownProfileOrAdmin, getUser);
router.patch("/:id", protect, ownProfileOrAdmin, updateUser);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;