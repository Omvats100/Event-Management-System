const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { sendEmail } = require('../utils/email');

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const query = { user: req.user.id };
        if (status) {
            query.bookingStatus = status;
        }

        const total = await Booking.countDocuments(query);
        const bookings = await Booking.find(query)
            .populate('event', 'title image date startTime venue category')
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
        console.error('Get bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/bookings/:id
// @desc    Get booking details
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('event')
            .populate('user', 'name email phone');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user owns the booking or is admin
        if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this booking'
            });
        }

        res.json({
            success: true,
            booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/bookings
// @desc    Create a booking
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { eventId, tickets, attendeeDetails } = req.body;

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Check if event is in the future
        if (new Date(event.date) < new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot book past events'
            });
        }

        // Validate ticket availability
        let totalAmount = 0;
        const bookingTickets = [];

        for (const ticket of tickets) {
            const eventTicket = event.ticketTypes.find(t => t.name === ticket.ticketType);

            if (!eventTicket) {
                return res.status(400).json({
                    success: false,
                    message: `Ticket type '${ticket.ticketType}' not found`
                });
            }

            const available = eventTicket.quantity - eventTicket.sold;
            if (ticket.quantity > available) {
                return res.status(400).json({
                    success: false,
                    message: `Only ${available} tickets available for ${ticket.ticketType}`
                });
            }

            bookingTickets.push({
                ticketType: ticket.ticketType,
                quantity: ticket.quantity,
                price: eventTicket.price
            });

            totalAmount += eventTicket.price * ticket.quantity;
        }

        // Create booking
        const booking = await Booking.create({
            user: req.user.id,
            event: eventId,
            tickets: bookingTickets,
            totalAmount,
            attendeeDetails: attendeeDetails || [],
            bookingStatus: 'pending',
            paymentStatus: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/bookings/:id/confirm
// @desc    Confirm booking after payment
// @access  Private
router.put('/:id/confirm', protect, async (req, res) => {
    try {
        const { paymentId, paymentMethod } = req.body;

        const booking = await Booking.findById(req.params.id).populate('event');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Update event ticket counts
        const event = await Event.findById(booking.event._id);
        let totalTickets = 0;

        for (const ticket of booking.tickets) {
            const eventTicket = event.ticketTypes.find(t => t.name === ticket.ticketType);
            if (eventTicket) {
                eventTicket.sold += ticket.quantity;
                totalTickets += ticket.quantity;
            }
        }

        event.bookedCount += totalTickets;
        await event.save();

        // Update booking
        booking.paymentStatus = 'completed';
        booking.bookingStatus = 'confirmed';
        booking.paymentId = paymentId;
        booking.paymentMethod = paymentMethod || 'stripe';
        await booking.save();

        // Create notification
        await Notification.create({
            user: req.user.id,
            title: 'Booking Confirmed',
            message: `Your booking for "${event.title}" has been confirmed. Booking reference: ${booking.bookingReference}`,
            type: 'booking',
            relatedEvent: event._id,
            relatedBooking: booking._id
        });

        res.json({
            success: true,
            message: 'Booking confirmed successfully',
            booking
        });
    } catch (error) {
        console.error('Confirm booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('event');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        if (booking.bookingStatus === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled'
            });
        }

        // Restore ticket counts if booking was confirmed
        if (booking.bookingStatus === 'confirmed') {
            const event = await Event.findById(booking.event._id);
            let totalTickets = 0;

            for (const ticket of booking.tickets) {
                const eventTicket = event.ticketTypes.find(t => t.name === ticket.ticketType);
                if (eventTicket) {
                    eventTicket.sold -= ticket.quantity;
                    totalTickets += ticket.quantity;
                }
            }

            event.bookedCount -= totalTickets;
            await event.save();
        }

        booking.bookingStatus = 'cancelled';
        booking.paymentStatus = booking.paymentStatus === 'completed' ? 'refunded' : 'failed';
        await booking.save();

        // Create notification
        await Notification.create({
            user: req.user.id,
            title: 'Booking Cancelled',
            message: `Your booking for "${booking.event.title}" has been cancelled.`,
            type: 'cancellation',
            relatedEvent: booking.event._id,
            relatedBooking: booking._id
        });

        res.json({
            success: true,
            message: 'Booking cancelled successfully',
            booking
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/bookings/reference/:ref
// @desc    Get booking by reference
// @access  Private
router.get('/reference/:ref', protect, async (req, res) => {
    try {
        const booking = await Booking.findOne({ bookingReference: req.params.ref })
            .populate('event')
            .populate('user', 'name email phone');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.json({
            success: true,
            booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
