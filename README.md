# 🎫 Event Booking System

A complete MERN (MongoDB, Express.js, React, Node.js) stack Event Booking System similar to Eventbrite/Ticketmaster. This platform allows users to discover events, book tickets, and manage their bookings while providing admins with a comprehensive dashboard to manage events, bookings, and users.

![Event Booking System](https://via.placeholder.com/1200x400/6366f1/ffffff?text=Event+Booking+System)

## ✨ Features

### User Features
- 🔐 **Authentication** - Secure user registration and login with JWT
- 🎪 **Event Discovery** - Browse, search, and filter events by category, date, and location
- 📅 **Event Calendar** - Visual calendar for event date selection
- 🎟️ **Ticket Booking** - Select ticket types and quantities
- 💳 **Secure Payments** - Stripe integration for payment processing
- 📱 **Responsive Design** - Fully responsive on all devices
- 📧 **Email Notifications** - Booking confirmations and event reminders
- 👤 **User Profile** - Manage account settings and view booking history

### Admin Features
- 📊 **Dashboard** - Overview of events, bookings, revenue, and users
- 📝 **Event Management** - Create, edit, and delete events
- 🎫 **Booking Management** - View and manage all bookings
- 👥 **User Management** - Manage user accounts and roles
- 📈 **Analytics** - Visual charts for revenue and booking trends

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | v18.x+ | Runtime environment |
| Express.js | v4.18.2 | Web framework |
| MongoDB | v6.x+ | Database |
| Mongoose | v8.0.3 | ODM for MongoDB |
| JSON Web Token | v9.0.2 | Authentication |
| bcryptjs | v2.4.3 | Password hashing |
| Stripe | v14.10.0 | Payment processing |
| Nodemailer | v6.9.7 | Email service |
| Multer | v1.4.5-lts.1 | File uploads |
| node-cron | v3.0.3 | Scheduled tasks |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | v18.2.0 | UI library |
| React Router | v6.21.1 | Routing |
| Axios | v1.6.2 | HTTP client |
| Framer Motion | v10.16.16 | Animations |
| Lucide React | v0.298.0 | Icons |
| React Calendar | v4.7.0 | Calendar component |
| Recharts | v2.10.3 | Charts & graphs |
| React Hot Toast | v2.4.1 | Notifications |

## 📁 Project Structure

```
ticket/
├── server/                    # Backend
│   ├── index.js               # Entry point
│   ├── models/                # MongoDB models
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Booking.js
│   │   └── Notification.js
│   ├── routes/                # API routes
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── bookings.js
│   │   ├── payments.js
│   │   ├── admin.js
│   │   └── notifications.js
│   ├── middleware/            # Custom middleware
│   │   ├── auth.js
│   │   └── upload.js
│   └── utils/                 # Utilities
│       ├── email.js
│       └── cronJobs.js
├── client/                    # Frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/        # Reusable components
│       │   ├── Layout/
│       │   ├── EventCard.js
│       │   ├── PrivateRoute.js
│       │   ├── AdminRoute.js
│       │   └── LoadingSpinner.js
│       ├── context/           # React Context
│       │   └── AuthContext.js
│       ├── pages/             # Page components
│       │   ├── HomePage.js
│       │   ├── EventsPage.js
│       │   ├── EventDetailsPage.js
│       │   ├── LoginPage.js
│       │   ├── RegisterPage.js
│       │   ├── BookingsPage.js
│       │   ├── BookingDetailsPage.js
│       │   ├── CheckoutPage.js
│       │   ├── ProfilePage.js
│       │   ├── NotFound.js
│       │   └── admin/
│       │       ├── AdminDashboard.js
│       │       ├── AdminEvents.js
│       │       ├── AdminBookings.js
│       │       ├── AdminUsers.js
│       │       └── EventForm.js
│       ├── utils/             # Utilities
│       │   ├── api.js
│       │   └── helpers.js
│       ├── App.js
│       ├── index.js
│       └── index.css
├── .env                       # Environment variables
├── package.json               # Root package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:

- **Node.js** (v18.0.0 or higher) - [Download](https://nodejs.org/)
- **npm** (v9.0.0 or higher) - Comes with Node.js
- **MongoDB** (v6.0 or higher) - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Git** - [Download](https://git-scm.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ticket
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Configure environment variables**
   
   Create a `.env` file in the root directory with the following variables:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # MongoDB Connection
   MONGODB_URI=mongodb://localhost:27017/event-booking
   # For MongoDB Atlas: mongodb+srv://<username>:<password>@cluster.mongodb.net/event-booking

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRE=7d

   # Stripe Configuration (Get keys from https://stripe.com)
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

   # Email Configuration (Gmail example)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-specific-password
   EMAIL_FROM=noreply@eventbooking.com

   # Frontend URL
   CLIENT_URL=http://localhost:3000
   ```

### Running the Application

#### Development Mode (with hot reload)

1. **Start both backend and frontend concurrently**
   ```bash
   npm run dev
   ```
   
   Or run them separately:

2. **Start the backend server only**
   ```bash
   npm run server
   ```

3. **Start the frontend only**
   ```bash
   npm run client
   ```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

#### Production Mode

1. **Build the frontend**
   ```bash
   cd client
   npm run build
   cd ..
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/password` | Change password |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | Get all events |
| GET | `/api/events/:id` | Get single event |
| POST | `/api/events` | Create event (Admin) |
| PUT | `/api/events/:id` | Update event (Admin) |
| DELETE | `/api/events/:id` | Delete event (Admin) |
| GET | `/api/events/featured` | Get featured events |
| GET | `/api/events/search` | Search events |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my-bookings` | Get user's bookings |
| GET | `/api/bookings/:id` | Get booking details |
| POST | `/api/bookings/:id/confirm` | Confirm booking |
| POST | `/api/bookings/:id/cancel` | Cancel booking |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-payment-intent` | Create payment intent |
| POST | `/api/payments/webhook` | Stripe webhook |
| POST | `/api/payments/refund/:bookingId` | Process refund |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Get dashboard stats |
| GET | `/api/admin/events` | Get all events |
| GET | `/api/admin/bookings` | Get all bookings |
| GET | `/api/admin/users` | Get all users |
| PUT | `/api/admin/users/:id` | Update user |

## 🎨 Screenshots

### Home Page
![Home Page](https://via.placeholder.com/800x400/f3f4f6/374151?text=Home+Page)
- Hero section with search
- Featured events carousel
- Category browsing
- How it works section

### Events Page
![Events Page](https://via.placeholder.com/800x400/f3f4f6/374151?text=Events+Page)
- Grid layout with filters
- Category filtering
- Date filtering
- Search functionality

### Event Details
![Event Details](https://via.placeholder.com/800x400/f3f4f6/374151?text=Event+Details)
- Event information
- Ticket selection
- Venue map
- Reviews section

### Checkout Page
![Checkout](https://via.placeholder.com/800x400/f3f4f6/374151?text=Checkout+Page)
- Order summary
- Payment form
- Secure checkout

### Admin Dashboard
![Admin Dashboard](https://via.placeholder.com/800x400/f3f4f6/374151?text=Admin+Dashboard)
- Revenue charts
- Booking statistics
- Recent activity
- Quick actions

### Admin Events Management
![Events Management](https://via.placeholder.com/800x400/f3f4f6/374151?text=Events+Management)
- Events table
- Create/Edit forms
- Status management
- Bulk actions

## 🔧 Configuration

### MongoDB Setup

#### Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. Default connection: `mongodb://localhost:27017/event-booking`

#### MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a cluster
3. Create database user
4. Get connection string
5. Update `.env` with your connection string

### Stripe Setup

1. Create account at [Stripe](https://stripe.com)
2. Get test API keys from Dashboard > Developers > API keys
3. For webhooks:
   - Go to Developers > Webhooks
   - Add endpoint: `http://your-domain/api/payments/webhook`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy webhook secret to `.env`

### Email Setup (Gmail)

1. Enable 2-Step Verification in your Google account
2. Generate App Password:
   - Go to Google Account > Security > App passwords
   - Select "Mail" and your device
   - Copy generated password to `EMAIL_PASS` in `.env`

## 🧪 Testing

### Running Tests
```bash
# Run backend tests
npm test

# Run frontend tests
cd client && npm test
```

### Test Credentials

**Regular User:**
- Email: user@example.com
- Password: password123

**Admin User:**
- Email: admin@example.com
- Password: admin123

### Stripe Test Cards
| Card Number | Scenario |
|-------------|----------|
| 4242 4242 4242 4242 | Successful payment |
| 4000 0000 0000 0002 | Declined card |
| 4000 0025 0000 3155 | Requires authentication |

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - For Atlas, whitelist your IP

2. **Port Already in Use**
   ```bash
   # Kill process on port 5000
   npx kill-port 5000
   # Kill process on port 3000
   npx kill-port 3000
   ```

3. **npm install fails**
   ```bash
   # Clear npm cache
   npm cache clean --force
   # Delete node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Stripe Webhook Issues**
   - Use [Stripe CLI](https://stripe.com/docs/stripe-cli) for local testing
   - Run: `stripe listen --forward-to localhost:5000/api/payments/webhook`

## 📦 Deployment

### Deploying to Render/Railway/Heroku

1. Create production `.env` with real credentials
2. Build the frontend: `cd client && npm run build`
3. Set environment variables on the hosting platform
4. Deploy with `npm start`

### Environment Variables for Production
- Set `NODE_ENV=production`
- Use production MongoDB URI
- Use live Stripe keys
- Update `CLIENT_URL` to production URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.



## 🙏 Acknowledgments

- [React Documentation](https://react.dev)
- [Express.js](https://expressjs.com)
- [MongoDB](https://mongodb.com)
- [Stripe Documentation](https://stripe.com/docs)
- [Framer Motion](https://www.framer.com/motion)
- [Lucide Icons](https://lucide.dev)

---

 Event Booking System
# Event-mang.-App
