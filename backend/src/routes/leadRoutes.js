const express = require('express');
const router = express.Router();
const { 
  createLead, 
  getLeads, 
  getLeadById, 
  updateLead, 
  deleteLead, 
  getDashboardStats 
} = require('../controllers/leadController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Protect all routes below this middleware
router.use(protect);

// Dashboard stats route (MUST be placed before /:id)
router.get('/dashboard', getDashboardStats);

// Lead CRUD routes
router.post('/', authorize('Admin', 'Manager'), createLead);
router.get('/', getLeads);
router.get('/:id', getLeadById);
router.put('/:id', updateLead);
router.delete('/:id', authorize('Admin', 'Manager'), deleteLead);

module.exports = router;
