const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes
exports.protect = async (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                status: 'error',
                message: 'Not authorized - No token'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Check if it's the virtual admin
        if (decoded.id === 'admin-system') {
            req.user = {
                id: 'admin-system',
                role: 'admin',
                firstName: 'Admin',
                lastName: ''
            };
            return next();
        }

        // Get user from database for normal users (if any still exist)
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Not authorized - User not found'
            });
        }

        req.user = user;
        next();

    } catch (error) {
        res.status(401).json({
            status: 'error',
            message: 'Not authorized - Invalid token'
        });
    }
};

// Restrict to specific roles
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                status: 'error',
                message: 'You do not have permission to perform this action'
            });
        }
        next();
    };
};