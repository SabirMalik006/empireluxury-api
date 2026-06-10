const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/', galleryController.getAllImages);

// Protected routes (Admin only)
router.post('/', protect, restrictTo('admin'), upload.array('images', 20), galleryController.uploadImages);
router.delete('/:id', protect, restrictTo('admin'), galleryController.deleteImage);

module.exports = router;
