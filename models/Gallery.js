const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema({
    url: {
        type: String,
        required: [true, 'Image URL is required']
    },
    publicId: {
        type: String,
        required: [true, 'Public ID is required']
    },
    title: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    createdBy: {
        type: String,
        default: 'admin-system'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Gallery', gallerySchema);
