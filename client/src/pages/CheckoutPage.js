import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Calendar,
    Clock,
    MapPin,
    Ticket,
    CreditCard,
    Lock,
    AlertCircle,
    CheckCircle,
    Loader
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatDate, formatTime, formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';
import './CheckoutPage.css';

const CheckoutPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [event, setEvent] = useState(null);
    const [selectedTickets, setSelectedTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentStep, setPaymentStep] = useState('review'); // review, payment, success
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [cardDetails, setCardDetails] = useState({
        number: '',
        expiry: '',
        cvc: '',
        name: ''
    });
    const [errors, setErrors] = useState({});
    const [bookingResult, setBookingResult] = useState(null);

    useEffect(() => {
        if (!location.state?.eventId || !location.state?.tickets) {
            navigate('/events');
            return;
        }

        fetchEventDetails();
    }, [location.state, navigate]);

    const fetchEventDetails = async () => {
        try {
            const response = await api.get(`/events/${location.state.eventId}`);
            setEvent(response.data.data);
            setSelectedTickets(location.state.tickets);
        } catch (error) {
            toast.error('Failed to load event details');
            navigate('/events');
        } finally {
            setLoading(false);
        }
    };

    const calculateSubtotal = () => {
        return selectedTickets.reduce((sum, ticket) => sum + (ticket.price * ticket.quantity), 0);
    };

    const calculateFees = () => {
        return calculateSubtotal() * 0.05; // 5% service fee
    };

    const calculateTotal = () => {
        return calculateSubtotal() + calculateFees();
    };

    const getTotalTickets = () => {
        return selectedTickets.reduce((sum, ticket) => sum + ticket.quantity, 0);
    };

    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = (matches && matches[0]) || '';
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        return parts.length ? parts.join(' ') : value;
    };

    const formatExpiry = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (v.length >= 2) {
            return v.slice(0, 2) + '/' + v.slice(2, 4);
        }
        return v;
    };

    const handleCardChange = (e) => {
        const { name, value } = e.target;
        let formattedValue = value;

        if (name === 'number') {
            formattedValue = formatCardNumber(value);
        } else if (name === 'expiry') {
            formattedValue = formatExpiry(value);
        } else if (name === 'cvc') {
            formattedValue = value.replace(/[^0-9]/g, '').slice(0, 4);
        }

        setCardDetails(prev => ({ ...prev, [name]: formattedValue }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validateCard = () => {
        const newErrors = {};

        if (!cardDetails.name.trim()) {
            newErrors.name = 'Cardholder name is required';
        }

        if (cardDetails.number.replace(/\s/g, '').length < 16) {
            newErrors.number = 'Invalid card number';
        }

        if (cardDetails.expiry.length < 5) {
            newErrors.expiry = 'Invalid expiry date';
        } else {
            const [month, year] = cardDetails.expiry.split('/');
            const currentYear = new Date().getFullYear() % 100;
            const currentMonth = new Date().getMonth() + 1;
            if (parseInt(month) > 12 || parseInt(month) < 1) {
                newErrors.expiry = 'Invalid month';
            } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
                newErrors.expiry = 'Card has expired';
            }
        }

        if (cardDetails.cvc.length < 3) {
            newErrors.cvc = 'Invalid CVC';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleProceedToPayment = () => {
        setPaymentStep('payment');
    };

    const handlePayment = async () => {
        if (!validateCard()) return;

        setProcessing(true);

        try {
            // Create payment intent
            const paymentIntentRes = await api.post('/payments/create-payment-intent', {
                eventId: event._id,
                tickets: selectedTickets.map(t => ({
                    ticketType: t.type,
                    quantity: t.quantity
                }))
            });

            const { clientSecret } = paymentIntentRes.data;

            // Simulate payment confirmation (in production, use Stripe.js)
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Create booking
            const bookingRes = await api.post('/bookings', {
                eventId: event._id,
                tickets: selectedTickets.map(t => ({
                    ticketType: t.type,
                    quantity: t.quantity,
                    price: t.price
                })),
                paymentIntentId: clientSecret.split('_secret_')[0]
            });

            // Confirm booking
            await api.post(`/bookings/${bookingRes.data.data._id}/confirm`, {
                paymentIntentId: clientSecret.split('_secret_')[0]
            });

            setBookingResult(bookingRes.data.data);
            setPaymentStep('success');
            toast.success('Booking confirmed successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Payment failed. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="checkout-page">
                <div className="container">
                    <div className="loading-state">
                        <Loader className="spinner" size={48} />
                        <p>Loading checkout...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!event) return null;

    return (
        <div className="checkout-page">
            <div className="container">
                {paymentStep !== 'success' && (
                    <Link to={`/events/${event._id}`} className="back-link">
                        <ArrowLeft size={18} />
                        Back to Event
                    </Link>
                )}

                {/* Checkout Progress */}
                {paymentStep !== 'success' && (
                    <div className="checkout-progress">
                        <div className={`progress-step ${paymentStep === 'review' ? 'active' : ''} ${paymentStep === 'payment' ? 'completed' : ''}`}>
                            <div className="step-number">1</div>
                            <span>Review</span>
                        </div>
                        <div className="progress-line"></div>
                        <div className={`progress-step ${paymentStep === 'payment' ? 'active' : ''}`}>
                            <div className="step-number">2</div>
                            <span>Payment</span>
                        </div>
                    </div>
                )}

                {paymentStep === 'success' ? (
                    <motion.div
                        className="success-container"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="success-icon">
                            <CheckCircle size={80} />
                        </div>
                        <h1>Booking Confirmed!</h1>
                        <p>Your tickets have been booked successfully.</p>

                        <div className="success-details">
                            <div className="detail-row">
                                <span>Booking Reference</span>
                                <strong>{bookingResult?.bookingReference}</strong>
                            </div>
                            <div className="detail-row">
                                <span>Event</span>
                                <strong>{event.title}</strong>
                            </div>
                            <div className="detail-row">
                                <span>Date</span>
                                <strong>{formatDate(event.startDate)}</strong>
                            </div>
                            <div className="detail-row">
                                <span>Tickets</span>
                                <strong>{getTotalTickets()} ticket(s)</strong>
                            </div>
                            <div className="detail-row">
                                <span>Total Paid</span>
                                <strong>{formatCurrency(calculateTotal())}</strong>
                            </div>
                        </div>

                        <p className="confirmation-note">
                            A confirmation email has been sent to {user?.email}
                        </p>

                        <div className="success-actions">
                            <Link to={`/bookings/${bookingResult?._id}`} className="btn btn-primary">
                                View Booking
                            </Link>
                            <Link to="/events" className="btn btn-outline">
                                Browse More Events
                            </Link>
                        </div>
                    </motion.div>
                ) : (
                    <div className="checkout-grid">
                        {/* Main Content */}
                        <div className="checkout-main">
                            {paymentStep === 'review' ? (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                >
                                    {/* Event Summary */}
                                    <div className="checkout-section">
                                        <h2>Event Details</h2>
                                        <div className="event-summary-card">
                                            <img
                                                src={event.images?.[0] || '/placeholder-event.jpg'}
                                                alt={event.title}
                                            />
                                            <div className="event-info">
                                                <h3>{event.title}</h3>
                                                <div className="event-meta">
                                                    <span><Calendar size={16} /> {formatDate(event.startDate)}</span>
                                                    <span><Clock size={16} /> {formatTime(event.startDate)}</span>
                                                    <span><MapPin size={16} /> {event.venue?.name}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Ticket Summary */}
                                    <div className="checkout-section">
                                        <h2>Your Tickets</h2>
                                        <div className="tickets-summary">
                                            {selectedTickets.map((ticket, index) => (
                                                <div key={index} className="ticket-row">
                                                    <div className="ticket-info">
                                                        <Ticket size={18} />
                                                        <div>
                                                            <strong>{ticket.type}</strong>
                                                            <span>x {ticket.quantity}</span>
                                                        </div>
                                                    </div>
                                                    <div className="ticket-price">
                                                        {formatCurrency(ticket.price * ticket.quantity)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Attendee Info */}
                                    <div className="checkout-section">
                                        <h2>Attendee Information</h2>
                                        <div className="attendee-info">
                                            <div className="info-row">
                                                <label>Name</label>
                                                <span>{user?.name}</span>
                                            </div>
                                            <div className="info-row">
                                                <label>Email</label>
                                                <span>{user?.email}</span>
                                            </div>
                                        </div>
                                        <p className="info-note">
                                            Tickets will be sent to this email address
                                        </p>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                >
                                    {/* Payment Form */}
                                    <div className="checkout-section">
                                        <h2><CreditCard size={24} /> Payment Details</h2>

                                        <div className="payment-methods">
                                            <button
                                                className={`payment-method ${paymentMethod === 'card' ? 'active' : ''}`}
                                                onClick={() => setPaymentMethod('card')}
                                            >
                                                <CreditCard size={20} />
                                                Credit/Debit Card
                                            </button>
                                        </div>

                                        <div className="card-form">
                                            <div className="form-group">
                                                <label>Cardholder Name</label>
                                                <input
                                                    type="text"
                                                    name="name"
                                                    value={cardDetails.name}
                                                    onChange={handleCardChange}
                                                    placeholder="Name on card"
                                                    className={errors.name ? 'error' : ''}
                                                />
                                                {errors.name && <span className="error-text">{errors.name}</span>}
                                            </div>

                                            <div className="form-group">
                                                <label>Card Number</label>
                                                <input
                                                    type="text"
                                                    name="number"
                                                    value={cardDetails.number}
                                                    onChange={handleCardChange}
                                                    placeholder="1234 5678 9012 3456"
                                                    maxLength={19}
                                                    className={errors.number ? 'error' : ''}
                                                />
                                                {errors.number && <span className="error-text">{errors.number}</span>}
                                            </div>

                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Expiry Date</label>
                                                    <input
                                                        type="text"
                                                        name="expiry"
                                                        value={cardDetails.expiry}
                                                        onChange={handleCardChange}
                                                        placeholder="MM/YY"
                                                        maxLength={5}
                                                        className={errors.expiry ? 'error' : ''}
                                                    />
                                                    {errors.expiry && <span className="error-text">{errors.expiry}</span>}
                                                </div>
                                                <div className="form-group">
                                                    <label>CVC</label>
                                                    <input
                                                        type="text"
                                                        name="cvc"
                                                        value={cardDetails.cvc}
                                                        onChange={handleCardChange}
                                                        placeholder="123"
                                                        maxLength={4}
                                                        className={errors.cvc ? 'error' : ''}
                                                    />
                                                    {errors.cvc && <span className="error-text">{errors.cvc}</span>}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="security-note">
                                            <Lock size={16} />
                                            <span>Your payment information is encrypted and secure</span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </div>

                        {/* Order Summary Sidebar */}
                        <div className="checkout-sidebar">
                            <div className="order-summary">
                                <h3>Order Summary</h3>

                                <div className="summary-items">
                                    {selectedTickets.map((ticket, index) => (
                                        <div key={index} className="summary-item">
                                            <span>{ticket.type} x {ticket.quantity}</span>
                                            <span>{formatCurrency(ticket.price * ticket.quantity)}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="summary-divider"></div>

                                <div className="summary-row">
                                    <span>Subtotal</span>
                                    <span>{formatCurrency(calculateSubtotal())}</span>
                                </div>
                                <div className="summary-row">
                                    <span>Service Fee</span>
                                    <span>{formatCurrency(calculateFees())}</span>
                                </div>

                                <div className="summary-divider"></div>

                                <div className="summary-total">
                                    <span>Total</span>
                                    <span>{formatCurrency(calculateTotal())}</span>
                                </div>

                                {paymentStep === 'review' ? (
                                    <button
                                        className="btn btn-primary btn-block"
                                        onClick={handleProceedToPayment}
                                    >
                                        Continue to Payment
                                    </button>
                                ) : (
                                    <button
                                        className="btn btn-primary btn-block"
                                        onClick={handlePayment}
                                        disabled={processing}
                                    >
                                        {processing ? (
                                            <>
                                                <Loader className="spinner" size={18} />
                                                Processing...
                                            </>
                                        ) : (
                                            <>Pay {formatCurrency(calculateTotal())}</>
                                        )}
                                    </button>
                                )}

                                {paymentStep === 'payment' && (
                                    <button
                                        className="btn btn-outline btn-block"
                                        onClick={() => setPaymentStep('review')}
                                        disabled={processing}
                                    >
                                        Back to Review
                                    </button>
                                )}

                                <div className="policy-links">
                                    <a href="#">Refund Policy</a>
                                    <a href="#">Terms of Service</a>
                                </div>
                            </div>

                            <div className="guarantee-box">
                                <CheckCircle size={20} />
                                <div>
                                    <strong>100% Guaranteed</strong>
                                    <p>Get your tickets or your money back</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CheckoutPage;
