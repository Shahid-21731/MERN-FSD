const router = require("express").Router();
const c = require("../controller/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", c.register);
router.post("/login", c.login);
router.post("/logout", protect, c.logout);
router.get("/me", protect, c.me);

module.exports = router;
