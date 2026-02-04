import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Calendar, Clock, MapPin, Users, Star, Share2, Heart,
    Ticket, ChevronRight, Check, AlertCircle, Minus, Plus
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatCurrency, getCategoryColor } from '../utils/helpers';
import LoadingSpinner from '../components/LoadingSpinner';
import './EventDetailsPage.css';

const EventDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedTickets, setSelectedTickets] = useState({});
    const [bookingLoading, setBookingLoading] = useState(false);

    useEffect(() => {
        fetchEvent();
    }, [id]);

    const fetchEvent = async () => {
        try {
            const res = await api.get(`/events/${id}`);
            setEvent(res.data.event);
            // Initialize selected tickets
            const initial = {};
            res.data.event.ticketTypes?.forEach(t => {
                initial[t.name] = 0;
            });
            setSelectedTickets(initial);
        } catch (error) {
            console.error('Error fetching event:', error);
            toast.error('Event not found');
            navigate('/events');
        } finally {
            setLoading(false);
        }
    };

    const updateTicketCount = (ticketName, delta) => {
        const ticket = event.ticketTypes.find(t => t.name === ticketName);
        const available = ticket.quantity - ticket.sold;
        const current = selectedTickets[ticketName] || 0;
        const newValue = Math.max(0, Math.min(current + delta, available, 10));
        setSelectedTickets(prev => ({ ...prev, [ticketName]: newValue }));
    };

    const getTotalAmount = () => {
        return Object.entries(selectedTickets).reduce((total, [name, qty]) => {
            const ticket = event.ticketTypes.find(t => t.name === name);
            return total + (ticket?.price || 0) * qty;
        }, 0);
    };

    const getTotalTickets = () => {
        return Object.values(selectedTickets).reduce((sum, qty) => sum + qty, 0);
    };

    const handleBooking = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to book tickets');
            navigate('/login', { state: { from: `/events/${id}` } });
            return;
        }

        if (getTotalTickets() === 0) {
            toast.error('Please select at least one ticket');
            return;
        }

        setBookingLoading(true);
        try {
            const tickets = Object.entries(selectedTickets)
                .filter(([_, qty]) => qty > 0)
                .map(([ticketType, quantity]) => ({ ticketType, quantity }));

            const res = await api.post('/bookings', {
                eventId: event._id,
                tickets
            });

            toast.success('Booking created! Proceeding to payment...');
            navigate(`/checkout/${res.data.booking._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Booking failed');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    if (!event) {
        return null;
    }

    const categoryStyle = getCategoryColor(event.category);
    const available = event.totalCapacity - event.bookedCount;
    const isSoldOut = available <= 0;

    return (
        <div className="event-details-page">
            {/* Hero Section */}
            <div className="event-hero">
                <div className="event-hero-image">
                    <img
                        src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=600&fit=crop'}
                        alt={event.title}
                    />
                    <div className="event-hero-overlay"></div>
                </div>
                <div className="container event-hero-content">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span
                            className="event-category-badge"
                            style={{ backgroundColor: categoryStyle.bg, color: categoryStyle.text }}
                        >
                            {event.category}
                        </span>
                        <h1 className="event-title">{event.title}</h1>
                        <div className="event-meta-row">
                            <div className="meta-item">
                                <Calendar size={18} />
                                <span>{formatDate(event.date)}</span>
                            </div>
                            <div className="meta-item">
                                <Clock size={18} />
                                <span>{event.startTime} - {event.endTime}</span>
                            </div>
                            <div className="meta-item">
                                <MapPin size={18} />
                                <span>{event.venue?.name}, {event.venue?.city}</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className="container">
                <div className="event-content-grid">
                    {/* Main Content */}
                    <div className="event-main">
                        {/* About Section */}
                        <section className="event-section">
                            <h2 className="section-title">About This Event</h2>
                            <div className="event-description">
                                {event.description}
                            </div>
                        </section>

                        {/* Venue Section */}
                        <section className="event-section">
                            <h2 className="section-title">Venue Details</h2>
                            <div className="venue-card">
                                <div className="venue-icon">
                                    <MapPin size={24} />
                                </div>
                                <div className="venue-info">
                                    <h3>{event.venue?.name}</h3>
                                    <p>{event.venue?.address}</p>
                                    <p>{event.venue?.city}, {event.venue?.state} {event.venue?.zipCode}</p>
                                </div>
                            </div>
                        </section>

                        {/* Reviews Section */}
                        {event.ratings && event.ratings.length > 0 && (
                            <section className="event-section">
                                <h2 className="section-title">Reviews</h2>
                                <div className="reviews-summary">
                                    <div className="rating-big">
                                        <Star size={24} fill="#F59E0B" color="#F59E0B" />
                                        <span>{event.averageRating}</span>
                                    </div>
                                    <span className="reviews-count">({event.ratings.length} reviews)</span>
                                </div>
                                <div className="reviews-list">
                                    {event.ratings.slice(0, 5).map((review, index) => (
                                        <div key={index} className="review-card">
                                            <div className="review-header">
                                                <div className="reviewer-avatar">
                                                    {review.user?.name?.charAt(0) || 'U'}
                                                </div>
                                                <div>
                                                    <div className="reviewer-name">{review.user?.name || 'User'}</div>
                                                    <div className="review-stars">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star
                                                                key={i}
                                                                size={14}
                                                                fill={i < review.rating ? '#F59E0B' : 'none'}
                                                                color="#F59E0B"
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            {review.review && <p className="review-text">{review.review}</p>}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Sidebar - Booking Card */}
                    <div className="event-sidebar">
                        <div className="booking-card">
                            <div className="booking-card-header">
                                <h3>Select Tickets</h3>
                                {isSoldOut ? (
                                    <span className="badge badge-error">Sold Out</span>
                                ) : available < 50 ? (
                                    <span className="badge badge-warning">Only {available} left!</span>
                                ) : null}
                            </div>

                            <div className="ticket-types">
                                {event.ticketTypes?.map((ticket) => {
                                    const ticketAvailable = ticket.quantity - ticket.sold;
                                    const isTicketSoldOut = ticketAvailable <= 0;

                                    return (
                                        <div key={ticket.name} className={`ticket-type ${isTicketSoldOut ? 'sold-out' : ''}`}>
                                            <div className="ticket-info">
                                                <div className="ticket-name">{ticket.name}</div>
                                                {ticket.description && (
                                                    <div className="ticket-desc">{ticket.description}</div>
                                                )}
                                                <div className="ticket-price">{formatCurrency(ticket.price)}</div>
                                                <div className="ticket-available">
                                                    {isTicketSoldOut ? 'Sold Out' : `${ticketAvailable} available`}
                                                </div>
                                            </div>

                                            {!isTicketSoldOut && (
                                                <div className="ticket-selector">
                                                    <button
                                                        className="qty-btn"
                                                        onClick={() => updateTicketCount(ticket.name, -1)}
                                                        disabled={selectedTickets[ticket.name] === 0}
                                                    >
                                                        <Minus size={16} />
                                                    </button>
                                                    <span className="qty-value">{selectedTickets[ticket.name] || 0}</span>
                                                    <button
                                                        className="qty-btn"
                                                        onClick={() => updateTicketCount(ticket.name, 1)}
                                                        disabled={selectedTickets[ticket.name] >= Math.min(ticketAvailable, 10)}
                                                    >
                                                        <Plus size={16} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {getTotalTickets() > 0 && (
                                <div className="booking-summary">
                                    <div className="summary-row">
                                        <span>Total Tickets</span>
                                        <span>{getTotalTickets()}</span>
                                    </div>
                                    <div className="summary-row total">
                                        <span>Total Amount</span>
                                        <span>{formatCurrency(getTotalAmount())}</span>
                                    </div>
                                </div>
                            )}

                            <button
                                className="btn btn-primary btn-lg book-btn"
                                onClick={handleBooking}
                                disabled={isSoldOut || getTotalTickets() === 0 || bookingLoading}
                            >
                                {bookingLoading ? (
                                    <span>Processing...</span>
                                ) : isSoldOut ? (
                                    'Sold Out'
                                ) : (
                                    <>
                                        <Ticket size={20} />
                                        Book Now
                                    </>
                                )}
                            </button>

                            <div className="booking-features">
                                <div className="feature-item">
                                    <Check size={16} />
                                    <span>Instant confirmation</span>
                                </div>
                                <div className="feature-item">
                                    <Check size={16} />
                                    <span>Secure payment</span>
                                </div>
                                <div className="feature-item">
                                    <Check size={16} />
                                    <span>Free cancellation</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetailsPage;
