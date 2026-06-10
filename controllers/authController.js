const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

exports.register = async (req, res) => {
    return res.status(403).json({
        status: 'error',
        message: 'Registration is disabled. Only admin access is allowed.'
    });
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!password) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide the admin password'
            });
        }

        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        
        // Check if it matches the .env admin password
        if (password !== adminPassword) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid admin password'
            });
        }

        // Generate a token for a virtual admin user
        // We use a special ID "admin-system" to identify this as the admin
        const token = jwt.sign({ id: 'admin-system', role: 'admin' }, process.env.JWT_SECRET, {
            expiresIn: '30d'
        });

        res.status(200).json({
            status: 'success',
            token,
            data: {
                user: {
                    id: 'admin-system',
                    firstName: 'Admin',
                    lastName: '',
                    email: 'admin@empire.com',
                    role: 'admin'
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

exports.getProfile = async (req, res) => {
    try {
        // Handle virtual admin
        if (req.user.id === 'admin-system') {
            return res.status(200).json({
                status: 'success',
                data: {
                    user: {
                        id: 'admin-system',
                        firstName: 'Admin',
                        lastName: '',
                        email: 'admin@empire.com',
                        role: 'admin'
                    }
                }
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        res.status(200).json({
            status: 'success',
            data: { user }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, phone, country } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { firstName, lastName, phone, country },
            { new: true }
        );
        res.status(200).json({
            status: 'success',
            data: { user }
        });
    } catch (error) {
        res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};