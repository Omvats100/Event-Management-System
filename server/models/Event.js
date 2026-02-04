const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide event title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Please provide event description'],
        maxlength: [2000, 'Description cannot be more than 2000 characters']
    },
    category: {
        type: String,
        required: [true, 'Please provide event category'],
        enum: ['concert', 'conference', 'workshop', 'sports', 'theater', 'festival', 'meetup', 'other']
    },
    image: {
        type: String,
        default: ''
    },
    venue: {
        name: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String },
        country: { type: String, default: 'India' },
        zipCode: { type: String },
        coordinates: {
            lat: { type: Number },
            lng: { type: Number }
        }
    },
    date: {
        type: Date,
        required: [true, 'Please provide event date']
    },
    startTime: {
        type: String,
        required: [true, 'Please provide start time']
    },
    endTime: {
        type: String,
        required: [true, 'Please provide end time']
    },
    ticketTypes: [{
        name: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 0 },
        sold: { type: Number, default: 0 },
        description: { type: String }
    }],
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'cancelled', 'completed'],
        default: 'published'
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    tags: [{
        type: String
    }],
    totalCapacity: {
        type: Number,
        required: true
    },
    bookedCount: {
        type: Number,
        default: 0
    },
    views: {
        type: Number,
        default: 0
    },
    ratings: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        review: { type: String },
        createdAt: { type: Date, default: Date.now }
    }],
    averageRating: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for search
eventSchema.index({ title: 'text', description: 'text', 'venue.city': 'text' });

// Calculate available tickets
eventSchema.virtual('availableTickets').get(function () {
    return this.totalCapacity - this.bookedCount;
});

// Check if event is sold out
eventSchema.virtual('isSoldOut').get(function () {
    return this.bookedCount >= this.totalCapacity;
});

// Update average rating
eventSchema.methods.calculateAverageRating = function () {
    if (this.ratings.length === 0) {
        this.averageRating = 0;
    } else {
        const sum = this.ratings.reduce((acc, item) => acc + item.rating, 0);
        this.averageRating = (sum / this.ratings.length).toFixed(1);
    }
    return this.save();
};

module.exports = mongoose.model('Event', eventSchema);
