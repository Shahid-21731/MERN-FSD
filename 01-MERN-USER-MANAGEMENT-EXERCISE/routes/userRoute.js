const router = require("express").Router();
const c = require("../controller/userController");

router.post("/", c.addUser);
router.get("/", c.getAllUsers);
router.get("/:id", c.getAUser);
router.patch("/:id", c.updateUser);
router.delete("/:id", c.deleteUser);

module.exports = router;
