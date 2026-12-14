const express = require('express');
const router = express.Router();
const { register, registerStaff, login, getMe } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/staff/register', registerStaff);
router.post('/login', login);
router.get('/me', authenticateToken, getMe);

module.exports = router;
