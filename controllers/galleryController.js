const Gallery = require('../models/Gallery');
const { cloudinary } = require('../config/cloudinary');

// Get all gallery images
exports.getAllImages = async (req, res) => {
    try {
        const images = await Gallery.find().sort('-createdAt');
        res.status(200).json({
            status: 'success',
            results: images.length,
            data: { images }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Upload new images
exports.uploadImages = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Please upload at least one image'
            });
        }

        const imagesData = req.files.map(file => ({
            url: file.path,
            publicId: file.filename,
            createdBy: req.user.id
        }));

        const images = await Gallery.insertMany(imagesData);

        res.status(201).json({
            status: 'success',
            message: `${images.length} images uploaded successfully`,
            data: { images }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// Delete image
exports.deleteImage = async (req, res) => {
    try {
        const image = await Gallery.findById(req.params.id);

        if (!image) {
            return res.status(404).json({
                status: 'error',
                message: 'Image not found'
            });
        }

        // Delete from Cloudinary
        await cloudinary.uploader.destroy(image.publicId);

        // Delete from DB
        await Gallery.findByIdAndDelete(req.params.id);

        res.status(200).json({
            status: 'success',
            message: 'Image deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};
