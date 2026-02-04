const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const Booking = require('../models/Booking');
const { protect } = require('../middleware/auth');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @route   POST /api/payments/create-intent
// @desc    Create payment intent for Stripe
// @access  Private
router.post('/create-intent', protect, async (req, res) => {
    try {
        const { bookingId } = req.body;

        const booking = await Booking.findById(bookingId).populate('event', 'title');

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

        if (booking.paymentStatus === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Payment already completed for this booking'
            });
        }

        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(booking.totalAmount * 100), // Convert to cents
            currency: 'inr',
            metadata: {
                bookingId: booking._id.toString(),
                bookingReference: booking.bookingReference,
                eventTitle: booking.event.title
            }
        });

        res.json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id
        });
    } catch (error) {
        console.error('Create payment intent error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating payment intent'
        });
    }
});

// @route   POST /api/payments/confirm
// @desc    Confirm payment and update booking
// @access  Private
router.post('/confirm', protect, async (req, res) => {
    try {
        const { paymentIntentId, bookingId } = req.body;

        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Verify payment with Stripe
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status === 'succeeded') {
            booking.paymentStatus = 'completed';
            booking.paymentId = paymentIntentId;
            booking.paymentMethod = 'stripe';
            await booking.save();

            res.json({
                success: true,
                message: 'Payment confirmed successfully',
                booking
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Payment not completed'
            });
        }
    } catch (error) {
        console.error('Confirm payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error confirming payment'
        });
    }
});

// @route   POST /api/payments/webhook
// @desc    Handle Stripe webhook events
// @access  Public
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            const bookingId = paymentIntent.metadata.bookingId;

            if (bookingId) {
                await Booking.findByIdAndUpdate(bookingId, {
                    paymentStatus: 'completed',
                    paymentId: paymentIntent.id
                });
            }
            break;

        case 'payment_intent.payment_failed':
            const failedPayment = event.data.object;
            const failedBookingId = failedPayment.metadata.bookingId;

            if (failedBookingId) {
                await Booking.findByIdAndUpdate(failedBookingId, {
                    paymentStatus: 'failed'
                });
            }
            break;

        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

// @route   POST /api/payments/refund
// @desc    Process refund for a booking
// @access  Private/Admin
router.post('/refund', protect, async (req, res) => {
    try {
        const { bookingId } = req.body;

        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.paymentStatus !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Payment was not completed for this booking'
            });
        }

        // Process refund with Stripe
        const refund = await stripe.refunds.create({
            payment_intent: booking.paymentId
        });

        if (refund.status === 'succeeded') {
            booking.paymentStatus = 'refunded';
            await booking.save();

            res.json({
                success: true,
                message: 'Refund processed successfully'
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Refund processing failed'
            });
        }
    } catch (error) {
        console.error('Refund error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing refund'
        });
    }
});

// @route   GET /api/payments/config
// @desc    Get Stripe publishable key
// @access  Public
router.get('/config', (req, res) => {
    res.json({
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
    });
});

module.exports = router;
