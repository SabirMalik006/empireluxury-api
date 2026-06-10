const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// @desc    Get all users (admin only)
// @route   GET /api/users
exports.getAllUsers = catchAsync(async (req, res, next) => {
    const users = await User.find().select('-password').sort('-createdAt');
    
    res.status(200).json({
        status: 'success',
        results: users.length,
        data: {
            users
        }
    });
});

// @desc    Get single user (admin only)
// @route   GET /api/users/:id
exports.getUser = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }
    
    res.status(200).json({
        status: 'success',
        data: {
            user
        }
    });
});

// @desc    Create new user (admin only)
// @route   POST /api/users
exports.createUser = catchAsync(async (req, res, next) => {
    const { firstName, lastName, email, phone, country, password, role } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new AppError('User already exists with this email', 400));
    }
    
    const user = await User.create({
        firstName,
        lastName,
        email,
        phone,
        country,
        password,
        role: role || 'user'
    });
    
    user.password = undefined;
    
    res.status(201).json({
        status: 'success',
        data: {
            user
        }
    });
});

// @desc    Update user (admin only)
// @route   PATCH /api/users/:id
exports.updateUser = catchAsync(async (req, res, next) => {
    const { firstName, lastName, phone, country, role, isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
        req.params.id,
        { firstName, lastName, phone, country, role, isActive },
        { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }
    
    res.status(200).json({
        status: 'success',
        data: {
            user
        }
    });
});

// @desc    Delete user (admin only)
// @route   DELETE /api/users/:id
exports.deleteUser = catchAsync(async (req, res, next) => {
    const user = await User.findByIdAndDelete(req.params.id);
    
    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }
    
    res.status(200).json({
        status: 'success',
        message: 'User deleted successfully'
    });
});

// @desc    Get users stats (admin only)
// @route   GET /api/users/stats
exports.getUserStats = catchAsync(async (req, res, next) => {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });
    
    // Users joined this month
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const newUsersThisMonth = await User.countDocuments({
        createdAt: { $gte: startOfMonth }
    });
    
    res.status(200).json({
        status: 'success',
        data: {
            stats: {
                totalUsers,
                activeUsers,
                inactiveUsers,
                newUsersThisMonth
            }
        }
    });
});