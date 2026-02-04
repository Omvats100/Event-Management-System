const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    tickets: [{
        ticketType: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true }
    }],
    totalAmount: {
        type: Number,
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded'],
        default: 'pending'
    },
    paymentId: {
        type: String
    },
    paymentMethod: {
        type: String,
        enum: ['stripe', 'paypal', 'card'],
        default: 'stripe'
    },
    bookingStatus: {
        type: String,
        enum: ['confirmed', 'cancelled', 'pending'],
        default: 'pending'
    },
    bookingReference: {
        type: String,
        unique: true
    },
    attendeeDetails: [{
        name: { type: String },
        email: { type: String },
        phone: { type: String }
    }],
    qrCode: {
        type: String
    },
    checkedIn: {
        type: Boolean,
        default: false
    },
    checkedInAt: {
        type: Date
    },
    reminderSent: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Generate unique booking reference
bookingSchema.pre('save', async function (next) {
    if (!this.bookingReference) {
        const prefix = 'EVT';
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 7).toUpperCase();
        this.bookingReference = `${prefix}${timestamp}${random}`;
    }
    next();
});

// Index for faster queries
bookingSchema.index({ user: 1, event: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
