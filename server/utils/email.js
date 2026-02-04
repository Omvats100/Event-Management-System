const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Send email
exports.sendEmail = async (options) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `Event Booking <${process.env.EMAIL_USER}>`,
            to: options.to,
            subject: options.subject,
            html: options.html,
            text: options.text
        };

        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${options.to}`);
        return true;
    } catch (error) {
        console.error('Email sending error:', error);
        return false;
    }
};

// Email templates
exports.emailTemplates = {
    bookingConfirmation: (booking, event, user) => ({
        subject: `Booking Confirmed - ${event.title}`,
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .ticket-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .btn { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Booking Confirmed!</h1>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>Your booking has been confirmed! Here are your ticket details:</p>
            
            <div class="ticket-info">
              <h3>${event.title}</h3>
              <p><strong>📅 Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
              <p><strong>⏰ Time:</strong> ${event.startTime} - ${event.endTime}</p>
              <p><strong>📍 Venue:</strong> ${event.venue.name}, ${event.venue.city}</p>
              <p><strong>🎫 Booking Reference:</strong> ${booking.bookingReference}</p>
              <p><strong>💰 Total Amount:</strong> ₹${booking.totalAmount}</p>
            </div>
            
            <p>Please present your booking reference at the venue for entry.</p>
            <p style="text-align: center; margin-top: 30px;">
              <a href="${process.env.CLIENT_URL}/bookings/${booking._id}" class="btn">View Booking</a>
            </p>
          </div>
          <div class="footer">
            <p>Thank you for booking with us!</p>
            <p>© 2024 Event Booking System</p>
          </div>
        </div>
      </body>
      </html>
    `
    }),

    eventReminder: (booking, event, user) => ({
        subject: `Reminder: ${event.title} is Tomorrow!`,
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .reminder-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px dashed #f5576c; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Event Reminder</h1>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>This is a friendly reminder that your event is tomorrow!</p>
            
            <div class="reminder-box">
              <h3>📌 ${event.title}</h3>
              <p><strong>📅 Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
              <p><strong>⏰ Time:</strong> ${event.startTime}</p>
              <p><strong>📍 Venue:</strong> ${event.venue.name}, ${event.venue.address}</p>
              <p><strong>🎫 Reference:</strong> ${booking.bookingReference}</p>
            </div>
            
            <p>Don't forget to bring your booking reference!</p>
          </div>
          <div class="footer">
            <p>See you there! 🎉</p>
          </div>
        </div>
      </body>
      </html>
    `
    }),

    bookingCancellation: (booking, event, user) => ({
        subject: `Booking Cancelled - ${event.title}`,
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ff6b6b; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Cancelled</h1>
          </div>
          <div class="content">
            <p>Hi ${user.name},</p>
            <p>Your booking for <strong>${event.title}</strong> has been cancelled.</p>
            <p>Booking Reference: ${booking.bookingReference}</p>
            <p>If you paid for this booking, a refund will be processed within 5-7 business days.</p>
            <p>We hope to see you at another event soon!</p>
          </div>
        </div>
      </body>
      </html>
    `
    })
};
