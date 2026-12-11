const express = require('express');
const router = express.Router();
const {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
} = require('../controllers/usercontrollers');

router.post('/', addUser);
router.get('/', getAllUsers);
router.get('/:id', getAUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
