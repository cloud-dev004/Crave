const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  trackOrder,
  trackActiveOrdersByRoll,
  deleteOrder
} = require('../controllers/orders.controller');
const { authenticateToken, optionalAuthToken } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

// Student routes (optional auth for guest checkout)
router.post('/', optionalAuthToken, createOrder);

// Tracking (guest-friendly)
router.post('/track', trackOrder);
router.post('/track/active', trackActiveOrdersByRoll);
router.delete('/:id', optionalAuthToken, deleteOrder);

// Legacy/Auth routes
router.get('/my', authenticateToken, getMyOrders);

// Shared route (authorization logic inside controller)
router.get('/:id', authenticateToken, getOrderById);

// Admin only routes
router.get('/', authenticateToken, requireRole('admin'), getAllOrders);
router.patch('/:id/status', authenticateToken, requireRole('admin'), updateOrderStatus);

module.exports = router;
