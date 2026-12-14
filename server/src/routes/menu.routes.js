const express = require('express');
const router = express.Router();
const {
  getMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability
} = require('../controllers/menu.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

// Public/Student routes (could require auth if we don't want completely public viewing, but prompt implies students browse)
// We'll require authenticateToken as most canteen apps require login to see the menu to place orders, but prompt says "student users should be able to browse", existing app may or may not. We'll leave it public for now, or add auth if requested.
// Prompt: "For public/student browsing, do not unnecessarily require admin authorization."
router.get('/', getMenu);

// Admin only routes
router.post('/', authenticateToken, requireRole('admin'), createMenuItem);
router.put('/:id', authenticateToken, requireRole('admin'), updateMenuItem);
router.delete('/:id', authenticateToken, requireRole('admin'), deleteMenuItem);
router.patch('/:id/availability', authenticateToken, requireRole('admin'), toggleAvailability);

module.exports = router;
