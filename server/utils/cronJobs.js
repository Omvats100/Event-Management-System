const cron = require('node-cron');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const { sendEmail, emailTemplates } = require('./email');

// Send event reminders (runs every day at 9 AM)
const sendEventReminders = async () => {
    try {
        console.log('Running event reminder cron job...');

        // Get tomorrow's date
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const dayAfterTomorrow = new Date(tomorrow);
        dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

        // Find events happening tomorrow
        const upcomingEvents = await Event.find({
            date: { $gte: tomorrow, $lt: dayAfterTomorrow },
            status: 'published'
        });

        for (const event of upcomingEvents) {
            // Find bookings for this event that haven't received reminders
            const bookings = await Booking.find({
                event: event._id,
                bookingStatus: 'confirmed',
                reminderSent: false
            }).populate('user', 'name email');

            for (const booking of bookings) {
                // Create notification
                await Notification.create({
                    user: booking.user._id,
                    title: 'Event Reminder',
                    message: `Reminder: "${event.title}" is tomorrow! Don't forget your booking reference: ${booking.bookingReference}`,
                    type: 'reminder',
                    relatedEvent: event._id,
                    relatedBooking: booking._id
                });

                // Send email reminder
                const emailTemplate = emailTemplates.eventReminder(booking, event, booking.user);
                await sendEmail({
                    to: booking.user.email,
                    subject: emailTemplate.subject,
                    html: emailTemplate.html
                });

                // Mark reminder as sent
                booking.reminderSent = true;
                await booking.save();
            }
        }

        console.log('Event reminders sent successfully');
    } catch (error) {
        console.error('Error sending event reminders:', error);
    }
};

// Clean up expired pending bookings (runs every hour)
const cleanupExpiredBookings = async () => {
    try {
        console.log('Running expired bookings cleanup...');

        // Delete bookings that are pending for more than 30 minutes
        const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);

        await Booking.deleteMany({
            bookingStatus: 'pending',
            paymentStatus: 'pending',
            createdAt: { $lt: thirtyMinutesAgo }
        });

        console.log('Expired bookings cleaned up');
    } catch (error) {
        console.error('Error cleaning up expired bookings:', error);
    }
};

// Update event status for past events (runs every day at midnight)
const updatePastEvents = async () => {
    try {
        console.log('Updating past events status...');

        await Event.updateMany(
            {
                date: { $lt: new Date() },
                status: 'published'
            },
            { status: 'completed' }
        );

        console.log('Past events updated');
    } catch (error) {
        console.error('Error updating past events:', error);
    }
};

// Start all cron jobs
exports.startReminderCron = () => {
    // Send reminders every day at 9 AM
    cron.schedule('0 9 * * *', sendEventReminders);

    // Clean up expired bookings every hour
    cron.schedule('0 * * * *', cleanupExpiredBookings);

    // Update past events every day at midnight
    cron.schedule('0 0 * * *', updatePastEvents);

    console.log('✅ Cron jobs scheduled');
};
