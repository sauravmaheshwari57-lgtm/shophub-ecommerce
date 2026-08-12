const express = require('express');
const router = express.Router();
const {
  updateProfile, getAddresses, addAddress, deleteAddress, getAllUsers, setUserRole
} = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.put('/profile', updateProfile);
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.delete('/addresses/:id', deleteAddress);
router.get('/', adminOnly, getAllUsers);
router.put('/:id/role', adminOnly, setUserRole);

module.exports = router;