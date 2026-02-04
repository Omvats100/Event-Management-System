import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Calendar, Clock, MapPin, Ticket, Download,
    Share2, X, CheckCircle, AlertCircle, ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { formatDate, formatCurrency, getStatusColor } from '../utils/helpers';
import LoadingSpinner from '../components/LoadingSpinner';
import './BookingDetailsPage.css';

const BookingDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);

    useEffect(() => {
        fetchBooking();
    }, [id]);

    const fetchBooking = async () => {
        try {
            const res = await api.get(`/bookings/${id}`);
            setBooking(res.data.booking);
        } catch (error) {
            console.error('Error fetching booking:', error);
            toast.error('Booking not found');
            navigate('/bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        setCancelling(true);
        try {
            await api.put(`/bookings/${id}/cancel`);
            toast.success('Booking cancelled successfully');
            fetchBooking();
            setShowCancelModal(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel booking');
        } finally {
            setCancelling(false);
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    if (!booking) {
        return null;
    }

    const event = booking.event;
    const isUpcoming = new Date(event.date) > new Date();
    const canCancel = booking.bookingStatus === 'confirmed' && isUpcoming;

    return (
        <div className="booking-details-page">
            <div className="container">
                <Link to="/bookings" className="back-link">
                    <ArrowLeft size={18} />
                    Back to Bookings
                </Link>

                <div className="booking-details-grid">
                    {/* Main Content */}
                    <div className="booking-main">
                        {/* Status Banner */}
                        <div className={`status-banner status-${booking.bookingStatus}`}>
                            {booking.bookingStatus === 'confirmed' && (
                                <>
                                    <CheckCircle size={24} />
                                    <div>
                                        <h3>Booking Confirmed!</h3>
                                        <p>Your tickets are ready. Show this at the venue for entry.</p>
                                    </div>
                                </>
                            )}
                            {booking.bookingStatus === 'pending' && (
                                <>
                                    <AlertCircle size={24} />
                                    <div>
                                        <h3>Payment Pending</h3>
                                        <p>Complete your payment to confirm this booking.</p>
                                    </div>
                                </>
                            )}
                            {booking.bookingStatus === 'cancelled' && (
                                <>
                                    <X size={24} />
                                    <div>
                                        <h3>Booking Cancelled</h3>
                                        <p>This booking has been cancelled.</p>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Event Info */}
                        <div className="booking-event-card">
                            <div className="event-image">
                                <img
                                    src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop'}
                                    alt={event.title}
                                />
                            </div>
                            <div className="event-details">
                                <h2>{event.title}</h2>
                                <div className="event-meta-list">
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
                                        <span>{event.venue?.name}, {event.venue?.address}, {event.venue?.city}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Ticket Details */}
                        <div className="section-card">
                            <h3 className="section-title">
                                <Ticket size={20} />
                                Ticket Details
                            </h3>
                            <div className="tickets-table">
                                <div className="table-header">
                                    <span>Type</span>
                                    <span>Qty</span>
                                    <span>Price</span>
                                    <span>Total</span>
                                </div>
                                {booking.tickets?.map((ticket, index) => (
                                    <div key={index} className="table-row">
                                        <span>{ticket.ticketType}</span>
                                        <span>{ticket.quantity}</span>
                                        <span>{formatCurrency(ticket.price)}</span>
                                        <span>{formatCurrency(ticket.price * ticket.quantity)}</span>
                                    </div>
                                ))}
                                <div className="table-footer">
                                    <span>Total Amount</span>
                                    <span className="total-amount">{formatCurrency(booking.totalAmount)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="booking-sidebar">
                        <div className="booking-reference-card">
                            <div className="qr-placeholder">
                                <Ticket size={48} />
                            </div>
                            <div className="reference-info">
                                <span className="label">Booking Reference</span>
                                <span className="reference">{booking.bookingReference}</span>
                            </div>
                            <p className="reference-note">
                                Show this reference at the venue for entry
                            </p>
                        </div>

                        {/* Payment Info */}
                        <div className="info-card">
                            <h4>Payment Details</h4>
                            <div className="info-row">
                                <span>Status</span>
                                <span className={`badge badge-${getStatusColor(booking.paymentStatus)}`}>
                                    {booking.paymentStatus}
                                </span>
                            </div>
                            {booking.paymentId && (
                                <div className="info-row">
                                    <span>Payment ID</span>
                                    <span className="mono">{booking.paymentId}</span>
                                </div>
                            )}
                            <div className="info-row">
                                <span>Method</span>
                                <span className="capitalize">{booking.paymentMethod}</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="booking-actions">
                            {booking.bookingStatus === 'pending' && (
                                <Link
                                    to={`/checkout/${booking._id}`}
                                    className="btn btn-primary btn-lg"
                                    style={{ width: '100%' }}
                                >
                                    Complete Payment
                                </Link>
                            )}

                            {canCancel && (
                                <button
                                    className="btn btn-danger"
                                    onClick={() => setShowCancelModal(true)}
                                    style={{ width: '100%' }}
                                >
                                    Cancel Booking
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Cancel Modal */}
            {showCancelModal && (
                <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Cancel Booking</h3>
                            <button
                                className="modal-close"
                                onClick={() => setShowCancelModal(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to cancel this booking?</p>
                            <p className="warning-text">
                                This action cannot be undone. A refund will be processed within 5-7 business days.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn btn-ghost"
                                onClick={() => setShowCancelModal(false)}
                            >
                                Keep Booking
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={handleCancelBooking}
                                disabled={cancelling}
                            >
                                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingDetailsPage;
