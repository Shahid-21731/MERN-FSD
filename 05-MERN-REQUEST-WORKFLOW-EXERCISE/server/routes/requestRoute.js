const router = require("express").Router();
const c = require("../controller/requestController");
const { protect, authorizeRole } = require("../middleware/authMiddleware");

router.use(protect);

router.post("/", authorizeRole("USER"), c.create);
router.get("/my", authorizeRole("USER"), c.my); // must be before /:id
router.get("/", authorizeRole("ADMIN"), c.all);
router.get("/:id", c.getOne);
router.patch("/:id/submit", c.submit);
router.patch("/:id/cancel", c.cancel);
router.patch("/:id/status", authorizeRole("ADMIN"), c.decide);
router.patch("/:id", c.edit);
router.delete("/:id", c.discard); // soft delete

module.exports = router;
