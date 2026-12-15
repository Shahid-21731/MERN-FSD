const router = require("express").Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const users = require("../controller/userController");

const admin = authorizeRoles("ADMIN");

router.get("/", protect, admin, users.getAllUsers);
router.get("/:id", protect, admin, users.getAUser);
router.get("/:id/requests", protect, admin, users.getRequests);
router.delete("/:id", protect, admin, users.deleteUser);

module.exports = router;
