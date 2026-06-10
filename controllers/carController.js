const Car = require('../models/Car');
const { cloudinary } = require('../config/cloudinary');

// Get all cars (Public)
exports.getAllCars = async (req, res) => {
    try {
        const cars = await Car.find().sort('-createdAt');
        
        res.status(200).json({
            status: 'success',
            results: cars.length,
            data: {
                cars
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Get single car
exports.getCar = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        
        if (!car) {
            return res.status(404).json({
                status: 'error',
                message: 'No car found with that ID'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                car
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Create car with images (Admin only)
exports.createCar = async (req, res) => {
    try {
        const { name, brand, price, status, description, year, mileage, fuelType, transmission } = req.body;
        
        // Process uploaded images
        let images = [];
        let thumbnail = null;

        if (req.files && req.files.length > 0) {
            // Har file ka URL aur publicId save karo
            images = req.files.map(file => ({
                url: file.path,
                publicId: file.filename
            }));
            
            // Pehli image ko thumbnail bana do
            thumbnail = {
                url: req.files[0].path,
                publicId: req.files[0].filename
            };
        }

        // Add user ID to car data
        const carData = {
            name,
            brand,
            price,
            status: status || 'available',
            description,
            year,
            mileage,
            fuelType,
            transmission,
            images,
            thumbnail,
            createdBy: req.user.id
        };

        const car = await Car.create(carData);
        
        res.status(201).json({
            status: 'success',
            message: 'Car created successfully',
            data: {
                car
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Update car with images
exports.updateCar = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        
        if (!car) {
            return res.status(404).json({
                status: 'error',
                message: 'No car found with that ID'
            });
        }

        // Update basic fields
        const { name, brand, price, status, description, year, mileage, fuelType, transmission } = req.body;
        
        car.name = name || car.name;
        car.brand = brand || car.brand;
        car.price = price || car.price;
        car.status = status || car.status;
        car.description = description || car.description;
        car.year = year || car.year;
        car.mileage = mileage || car.mileage;
        car.fuelType = fuelType || car.fuelType;
        car.transmission = transmission || car.transmission;

        // Add new images if any
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => ({
                url: file.path,
                publicId: file.filename
            }));
            
            car.images = [...car.images, ...newImages];
            
            // Agar thumbnail nahi hai to pehli nayi image ko thumbnail banao
            if (!car.thumbnail && newImages.length > 0) {
                car.thumbnail = newImages[0];
            }
        }

        await car.save();

        res.status(200).json({
            status: 'success',
            message: 'Car updated successfully',
            data: {
                car
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Delete image from car
exports.deleteCarImage = async (req, res) => {
    try {
        const { carId, imageId } = req.params;
        
        const car = await Car.findById(carId);
        
        if (!car) {
            return res.status(404).json({
                status: 'error',
                message: 'No car found with that ID'
            });
        }

        // Find image by publicId
        const imageIndex = car.images.findIndex(img => img.publicId === imageId);
        
        if (imageIndex === -1) {
            return res.status(404).json({
                status: 'error',
                message: 'Image not found'
            });
        }

        // Delete from Cloudinary
        await cloudinary.uploader.destroy(imageId);

        // Remove from array
        car.images.splice(imageIndex, 1);

        // Agar yehi image thumbnail thi to thumbnail update karo
        if (car.thumbnail && car.thumbnail.publicId === imageId) {
            car.thumbnail = car.images.length > 0 ? car.images[0] : null;
        }

        await car.save();

        res.status(200).json({
            status: 'success',
            message: 'Image deleted successfully',
            data: {
                images: car.images,
                thumbnail: car.thumbnail
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Delete car (with images from Cloudinary)
exports.deleteCar = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);

        if (!car) {
            return res.status(404).json({
                status: 'error',
                message: 'No car found with that ID'
            });
        }

        // Delete all images from Cloudinary
        if (car.images && car.images.length > 0) {
            for (const image of car.images) {
                await cloudinary.uploader.destroy(image.publicId);
            }
        }

        // Delete car from database
        await Car.findByIdAndDelete(req.params.id);

        res.status(200).json({
            status: 'success',
            message: 'Car deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Get dashboard stats
exports.getDashboardStats = async (req, res) => {
    try {
        const totalCars = await Car.countDocuments();
        const availableCars = await Car.countDocuments({ status: 'available' });
        const soldCars = await Car.countDocuments({ status: 'sold' });

        res.status(200).json({
            status: 'success',
            data: {
                stats: {
                    totalCars,
                    availableCars,
                    soldCars
                }
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};