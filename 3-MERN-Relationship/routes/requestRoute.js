const router = require("express").Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const requests = require("../controller/requestController");

const user = authorizeRoles("USER");
const admin = authorizeRoles("ADMIN");

router.post("/", protect, user, requests.create);
router.get("/my", protect, user, requests.myRequests);
router.get("/", protect, admin, requests.listAll);
router.get("/:id", protect, requests.getOne);
router.patch("/:id", protect, requests.edit);
router.patch("/:id/cancel", protect, requests.cancel);
router.patch("/:id/status", protect, admin, requests.decide);

module.exports = router;
