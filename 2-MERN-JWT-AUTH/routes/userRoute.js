const express = require('express');
const router = express.Router();
const {
  currentUser,
  getAllUsers,
  getoneUser,
  updateUser,
  deleteUser,
} = require('../controllers/usercontrollers');

router.post('/me', currentUser );
router.get('/', getAllUsers);
router.get('/:id', getoneUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
