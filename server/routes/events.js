const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/events
// @desc    Get all events with filters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 12,
            category,
            city,
            date,
            search,
            sortBy = 'date',
            order = 'asc',
            featured,
            status = 'published'
        } = req.query;

        const query = { status };

        // Category filter
        if (category && category !== 'all') {
            query.category = category;
        }

        // City filter
        if (city) {
            query['venue.city'] = { $regex: city, $options: 'i' };
        }

        // Date filter
        if (date) {
            const startDate = new Date(date);
            const endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 1);
            query.date = { $gte: startDate, $lt: endDate };
        }

        // Search filter
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { 'venue.city': { $regex: search, $options: 'i' } }
            ];
        }

        // Featured filter
        if (featured === 'true') {
            query.isFeatured = true;
        }

        // Only show future events by default
        if (!date) {
            query.date = { $gte: new Date() };
        }

        // Sort options
        const sortOptions = {};
        sortOptions[sortBy] = order === 'desc' ? -1 : 1;

        const total = await Event.countDocuments(query);
        const events = await Event.find(query)
            .populate('organizer', 'name email')
            .sort(sortOptions)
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
        console.error('Get events error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/events/featured
// @desc    Get featured events
// @access  Public
router.get('/featured', async (req, res) => {
    try {
        const events = await Event.find({
            status: 'published',
            isFeatured: true,
            date: { $gte: new Date() }
        })
            .populate('organizer', 'name')
            .sort({ date: 1 })
            .limit(6);

        res.json({
            success: true,
            events
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/events/categories
// @desc    Get event categories with counts
// @access  Public
router.get('/categories', async (req, res) => {
    try {
        const categories = await Event.aggregate([
            { $match: { status: 'published', date: { $gte: new Date() } } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            categories: categories.map(c => ({
                name: c._id,
                count: c.count
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/events/:id
// @desc    Get single event
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id)
            .populate('organizer', 'name email')
            .populate('ratings.user', 'name avatar');

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Increment view count
        event.views += 1;
        await event.save();

        res.json({
            success: true,
            event
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/events
// @desc    Create new event
// @access  Private/Admin
router.post('/', protect, authorize('admin'), upload.single('image'), [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('startTime').notEmpty().withMessage('Start time is required'),
    body('endTime').notEmpty().withMessage('End time is required'),
    body('totalCapacity').isNumeric().withMessage('Total capacity must be a number')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const eventData = {
            ...req.body,
            organizer: req.user.id,
            venue: JSON.parse(req.body.venue),
            ticketTypes: JSON.parse(req.body.ticketTypes),
            tags: req.body.tags ? JSON.parse(req.body.tags) : []
        };

        if (req.file) {
            eventData.image = `/uploads/${req.file.filename}`;
        }

        const event = await Event.create(eventData);

        res.status(201).json({
            success: true,
            message: 'Event created successfully',
            event
        });
    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), upload.single('image'), async (req, res) => {
    try {
        let event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        const updateData = { ...req.body };

        if (req.body.venue) {
            updateData.venue = JSON.parse(req.body.venue);
        }
        if (req.body.ticketTypes) {
            updateData.ticketTypes = JSON.parse(req.body.ticketTypes);
        }
        if (req.body.tags) {
            updateData.tags = JSON.parse(req.body.tags);
        }
        if (req.file) {
            updateData.image = `/uploads/${req.file.filename}`;
        }

        event = await Event.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true
        });

        res.json({
            success: true,
            message: 'Event updated successfully',
            event
        });
    } catch (error) {
        console.error('Update event error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   DELETE /api/events/:id
// @desc    Delete event
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        await Event.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Event deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/events/:id/review
// @desc    Add review to event
// @access  Private
router.post('/:id/review', protect, [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Check if user already reviewed
        const alreadyReviewed = event.ratings.find(
            r => r.user.toString() === req.user.id
        );

        if (alreadyReviewed) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this event'
            });
        }

        const { rating, review } = req.body;

        event.ratings.push({
            user: req.user.id,
            rating,
            review
        });

        await event.calculateAverageRating();

        res.json({
            success: true,
            message: 'Review added successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/events/:id/availability
// @desc    Check ticket availability
// @access  Public
router.get('/:id/availability', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        const availability = event.ticketTypes.map(ticket => ({
            name: ticket.name,
            price: ticket.price,
            available: ticket.quantity - ticket.sold,
            total: ticket.quantity
        }));

        res.json({
            success: true,
            availability,
            totalAvailable: event.totalCapacity - event.bookedCount,
            isSoldOut: event.bookedCount >= event.totalCapacity
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
