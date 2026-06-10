const Enquiry = require('../models/Enquiry');

// @desc    Get all enquiries (Admin only)
// @route   GET /api/enquiries
exports.getAllEnquiries = async (req, res) => {
    try {
        console.log('Fetching all enquiries for user:', req.user.id, 'Role:', req.user.role);
        const enquiries = await Enquiry.find().sort('-createdAt').populate('carId', 'name brand price');
        console.log('Found enquiries count:', enquiries.length);
        
        res.status(200).json({
            status: 'success',
            results: enquiries.length,
            data: {
                enquiries
            }
        });
    } catch (error) {
        console.error('Error in getAllEnquiries:', error);
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Get single enquiry (Admin only)
// @route   GET /api/enquiries/:id
exports.getEnquiry = async (req, res) => {
    try {
        const enquiry = await Enquiry.findById(req.params.id).populate('carId');
        
        if (!enquiry) {
            return res.status(404).json({
                status: 'error',
                message: 'No enquiry found with that ID'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                enquiry
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Create enquiry (Public)
// @route   POST /api/enquiries
exports.createEnquiry = async (req, res) => {
    try {
        const enquiry = await Enquiry.create(req.body);
        
        res.status(201).json({
            status: 'success',
            message: 'Enquiry submitted successfully',
            data: {
                enquiry
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Update enquiry (Admin only)
// @route   PATCH /api/enquiries/:id
exports.updateEnquiry = async (req, res) => {
    try {
        const enquiry = await Enquiry.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!enquiry) {
            return res.status(404).json({
                status: 'error',
                message: 'No enquiry found with that ID'
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Enquiry updated successfully',
            data: {
                enquiry
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Update enquiry status (Admin only)
// @route   PATCH /api/enquiries/:id/status
exports.updateEnquiryStatus = async (req, res) => {
    try {
        const { status } = req.body;
        
        const enquiry = await Enquiry.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!enquiry) {
            return res.status(404).json({
                status: 'error',
                message: 'Enquiry not found'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                enquiry
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Delete enquiry (Admin only)
// @route   DELETE /api/enquiries/:id
exports.deleteEnquiry = async (req, res) => {
    try {
        const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

        if (!enquiry) {
            return res.status(404).json({
                status: 'error',
                message: 'No enquiry found with that ID'
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Enquiry deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

// @desc    Get dashboard stats (Admin only)
// @route   GET /api/enquiries/stats/dashboard
exports.getEnquiryStats = async (req, res) => {
    try {
        const total = await Enquiry.countDocuments();
        const pending = await Enquiry.countDocuments({ status: 'pending' });
        const read = await Enquiry.countDocuments({ status: 'read' });
        const replied = await Enquiry.countDocuments({ status: 'replied' });
        const closed = await Enquiry.countDocuments({ status: 'closed' });

        res.status(200).json({
            status: 'success',
            data: {
                stats: {
                    total,
                    pending,
                    read,
                    replied,
                    closed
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