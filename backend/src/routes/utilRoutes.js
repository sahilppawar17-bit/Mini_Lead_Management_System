const express = require('express');
const router = express.Router();
const { enrichLead } = require('../controllers/utilController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/enrich-lead', protect, authorize('Admin', 'Manager'), enrichLead);

module.exports = router;
