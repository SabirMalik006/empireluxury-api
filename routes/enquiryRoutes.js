const express = require('express');
const router = express.Router();
const enquiryController = require('../controllers/enquiryController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Public routes
router.post('/', enquiryController.createEnquiry); // Anyone can submit enquiry

// Admin only routes - Notice: No router.use() here, we add middleware to each route
router.get('/', protect, restrictTo('admin'), enquiryController.getAllEnquiries);
router.get('/stats/dashboard', protect, restrictTo('admin'), enquiryController.getEnquiryStats);
router.get('/:id', protect, restrictTo('admin'), enquiryController.getEnquiry);
router.patch('/:id', protect, restrictTo('admin'), enquiryController.updateEnquiry);
router.patch('/:id/status', protect, restrictTo('admin'), enquiryController.updateEnquiryStatus);
router.delete('/:id', protect, restrictTo('admin'), enquiryController.deleteEnquiry);

module.exports = router;