const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true
    },
    carId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Car',
        default: null
    },
    carName: {
        type: String,
        default: ''
    },
    message: {
        type: String,
        required: [true, 'Message is required']
    },
    status: {
        type: String,
        enum: ['pending', 'read', 'replied', 'closed'],
        default: 'pending'
    },
    source: {
        type: String,
        enum: ['car-view', 'contact-page', 'whatsapp', 'website'],
        default: 'website'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Enquiry', enquirySchema);