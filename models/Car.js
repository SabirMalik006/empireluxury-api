const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    // ... existing fields ...
    name: {
        type: String,
        required: [true, 'Car name is required'],
        trim: true
    },
    brand: {
        type: String,
        required: [true, 'Brand is required'],
        trim: true
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: 0
    },
    status: {
        type: String,
        enum: ['available', 'sold'],
        default: 'available'
    },
    // New field for multiple images
    images: [{
        url: String,
        publicId: String
    }],
    // Thumbnail/main image
    thumbnail: {
        url: String,
        publicId: String
    },
    description: {
        type: String,
        default: ''
    },
    year: {
        type: Number
    },
    mileage: {
        type: String
    },
    fuelType: {
        type: String,
        enum: ['Petrol', 'Diesel', 'Hybrid', 'Electric']
    },
    transmission: {
        type: String,
        enum: ['Automatic', 'Manual']
    },
    createdBy: {
        type: String,
        default: 'admin-system'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Car', carSchema);