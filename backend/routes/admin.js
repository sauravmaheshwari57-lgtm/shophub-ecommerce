const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, getAllReturns, updateReturnStatus, getAllTransactions, getAllRefunds, updateRefundStatus, getLowStock } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/users', protect, adminOnly, getAllUsers);
router.get('/returns', protect, adminOnly, getAllReturns);
router.patch('/returns/:id', protect, adminOnly, updateReturnStatus);
router.get('/low-stock', protect, adminOnly, getLowStock);
router.get('/transactions', protect, adminOnly, getAllTransactions);
router.get('/refunds', protect, adminOnly, getAllRefunds);
router.patch('/refunds/:id', protect, adminOnly, updateRefundStatus);

module.exports = router;
