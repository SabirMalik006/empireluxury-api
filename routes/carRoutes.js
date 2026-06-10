const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/', carController.getAllCars);
router.get('/stats', carController.getDashboardStats);
router.get('/:id', carController.getCar);

// Protected routes - Admin only
router.post(
    '/', 
    protect, 
    restrictTo('admin'), 
    upload.array('images', 15), // Max 15 images
    carController.createCar
);

router.patch(
    '/:id', 
    protect, 
    restrictTo('admin'), 
    upload.array('images', 15),
    carController.updateCar
);

router.delete('/:id', protect, restrictTo('admin'), carController.deleteCar);

// Delete specific image
router.delete(
    '/:carId/images/:imageId', 
    protect, 
    restrictTo('admin'), 
    carController.deleteCarImage
);

module.exports = router;