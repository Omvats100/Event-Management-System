const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats
// @access  Private/Admin
router.get('/dashboard', protect, authorize('admin'), async (req, res) => {
    try {
        const totalEvents = await Event.countDocuments();
        const totalUsers = await User.countDocuments({ role: 'user' });
        const totalBookings = await Booking.countDocuments({ bookingStatus: 'confirmed' });

        // Revenue calculation
        const revenueResult = await Booking.aggregate([
            { $match: { paymentStatus: 'completed' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

        // Recent bookings
        const recentBookings = await Booking.find({ bookingStatus: 'confirmed' })
            .populate('user', 'name email')
            .populate('event', 'title date')
            .sort({ createdAt: -1 })
            .limit(10);

        // Upcoming events
        const upcomingEvents = await Event.find({
            date: { $gte: new Date() },
            status: 'published'
        })
            .sort({ date: 1 })
            .limit(5);

        // Monthly revenue for chart
        const monthlyRevenue = await Booking.aggregate([
            { $match: { paymentStatus: 'completed' } },
            {
                $group: {
                    _id: {
                        month: { $month: '$createdAt' },
                        year: { $year: '$createdAt' }
                    },
                    revenue: { $sum: '$totalAmount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
            { $limit: 12 }
        ]);

        // Category distribution
        const categoryStats = await Event.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);

        res.json({
            success: true,
            stats: {
                totalEvents,
                totalUsers,
                totalBookings,
                totalRevenue
            },
            recentBookings,
            upcomingEvents,
            monthlyRevenue,
            categoryStats
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/events
// @desc    Get all events for admin
// @access  Private/Admin
router.get('/events', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 20, status, category } = req.query;

        const query = {};
        if (status) query.status = status;
        if (category) query.category = category;

        const total = await Event.countDocuments(query);
        const events = await Event.find(query)
            .populate('organizer', 'name email')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({
            success: true,
            count: events.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            events
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/bookings
// @desc    Get all bookings for admin
// @access  Private/Admin
router.get('/bookings', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 20, status, eventId } = req.query;

        const query = {};
        if (status) query.bookingStatus = status;
        if (eventId) query.event = eventId;

        const total = await Booking.countDocuments(query);
        const bookings = await Booking.find(query)
            .populate('user', 'name email phone')
            .populate('event', 'title date venue')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({
            success: true,
            count: bookings.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            bookings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users for admin
// @access  Private/Admin
router.get('/users', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 20, role } = req.query;

        const query = {};
        if (role) query.role = role;

        const total = await User.countDocuments(query);
        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({
            success: true,
            count: users.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/admin/users/:id/role
// @desc    Update user role
// @access  Private/Admin
router.put('/users/:id/role', protect, authorize('admin'), async (req, res) => {
    try {
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User role updated successfully',
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/admin/notifications/broadcast
// @desc    Send broadcast notification to all users
// @access  Private/Admin
router.post('/notifications/broadcast', protect, authorize('admin'), async (req, res) => {
    try {
        const { title, message, type = 'system' } = req.body;

        const users = await User.find({ role: 'user' });

        const notifications = users.map(user => ({
            user: user._id,
            title,
            message,
            type
        }));

        await Notification.insertMany(notifications);

        res.json({
            success: true,
            message: `Notification sent to ${users.length} users`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/reports/revenue
// @desc    Get revenue report
// @access  Private/Admin
router.get('/reports/revenue', protect, authorize('admin'), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const match = { paymentStatus: 'completed' };
        if (startDate && endDate) {
            match.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const report = await Booking.aggregate([
            { $match: match },
            {
                $lookup: {
                    from: 'events',
                    localField: 'event',
                    foreignField: '_id',
                    as: 'eventDetails'
                }
            },
            { $unwind: '$eventDetails' },
            {
                $group: {
                    _id: {
                        eventId: '$event',
                        eventTitle: '$eventDetails.title'
                    },
                    totalRevenue: { $sum: '$totalAmount' },
                    bookingCount: { $sum: 1 }
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        const totalRevenue = report.reduce((sum, item) => sum + item.totalRevenue, 0);

        res.json({
            success: true,
            report,
            totalRevenue
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
