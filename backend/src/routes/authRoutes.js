const express = require('express');
const router = express.Router();
const { register, login, logout, getAgents } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/agents', protect, authorize('Admin', 'Manager'), getAgents);

module.exports = router;
