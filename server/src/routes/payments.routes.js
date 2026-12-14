const express = require('express');
const router = express.Router();
const {
  createPayment,
  verifyPayment,
  getPayment
} = require('../controllers/payments.controller');
const { authenticateToken, optionalAuthToken } = require('../middleware/auth.middleware');

router.post('/create', optionalAuthToken, createPayment);
router.post('/verify', optionalAuthToken, verifyPayment);
router.get('/:orderId', authenticateToken, getPayment);

module.exports = router;
