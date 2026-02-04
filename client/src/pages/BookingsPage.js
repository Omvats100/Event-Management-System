import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, Clock, MapPin, ChevronRight, Search, Filter } from 'lucide-react';
import api from '../utils/api';
import { formatShortDate, formatCurrency, getStatusColor } from '../utils/helpers';
import LoadingSpinner from '../components/LoadingSpinner';
import './BookingsPage.css';

const BookingsPage = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchBookings();
    }, [filter, currentPage]);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('page', currentPage);
            params.append('limit', 10);
            if (filter !== 'all') {
                params.append('status', filter);
            }

            const res = await api.get(`/bookings?${params.toString()}`);
            setBookings(res.data.bookings);
            setTotalPages(res.data.totalPages);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const statusFilters = [
        { id: 'all', label: 'All Bookings' },
        { id: 'confirmed', label: 'Confirmed' },
        { id: 'pending', label: 'Pending' },
        { id: 'cancelled', label: 'Cancelled' }
    ];

    return (
        <div className="bookings-page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">My Bookings</h1>
                    <p className="page-subtitle">View and manage your event bookings</p>
                </div>

                {/* Filters */}
                <div className="bookings-filters">
                    {statusFilters.map(f => (
                        <button
                            key={f.id}
                            className={`filter-chip ${filter === f.id ? 'active' : ''}`}
                            onClick={() => {
                                setFilter(f.id);
                                setCurrentPage(1);
                            }}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Bookings List */}
                {loading ? (
                    <LoadingSpinner />
                ) : bookings.length > 0 ? (
                    <>
                        <div className="bookings-list">
                            {bookings.map(booking => (
                                <Link
                                    key={booking._id}
                                    to={`/bookings/${booking._id}`}
                                    className="booking-card"
                                >
                                    <div className="booking-image">
                                        <img
                                            src={booking.event?.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=200&h=150&fit=crop'}
                                            alt={booking.event?.title}
                                        />
                                    </div>

                                    <div className="booking-info">
                                        <div className="booking-header">
                                            <h3 className="booking-title">{booking.event?.title || 'Event'}</h3>
                                            <span className={`badge badge-${getStatusColor(booking.bookingStatus)}`}>
                                                {booking.bookingStatus}
                                            </span>
                                        </div>

                                        <div className="booking-meta">
                                            <div className="meta-item">
                                                <Calendar size={14} />
                                                <span>{formatShortDate(booking.event?.date)}</span>
                                            </div>
                                            <div className="meta-item">
                                                <Clock size={14} />
                                                <span>{booking.event?.startTime}</span>
                                            </div>
                                            <div className="meta-item">
                                                <MapPin size={14} />
                                                <span>{booking.event?.venue?.city}</span>
                                            </div>
                                        </div>

                                        <div className="booking-footer">
                                            <div className="booking-details">
                                                <span className="booking-ref">Ref: {booking.bookingReference}</span>
                                                <span className="booking-tickets">
                                                    <Ticket size={14} />
                                                    {booking.tickets?.reduce((sum, t) => sum + t.quantity, 0)} tickets
                                                </span>
                                            </div>
                                            <div className="booking-amount">
                                                {formatCurrency(booking.totalAmount)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="booking-arrow">
                                        <ChevronRight size={20} />
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="pagination">
                                <button
                                    className="pagination-btn"
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(p => p - 1)}
                                >
                                    Previous
                                </button>
                                <span className="pagination-info">
                                    Page {currentPage} of {totalPages}
                                </span>
                                <button
                                    className="pagination-btn"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(p => p + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="empty-state">
                        <Ticket size={64} className="empty-state-icon" />
                        <h3 className="empty-state-title">No bookings found</h3>
                        <p className="empty-state-text">
                            {filter === 'all'
                                ? "You haven't made any bookings yet. Start exploring events!"
                                : `No ${filter} bookings found.`}
                        </p>
                        <Link to="/events" className="btn btn-primary">
                            Browse Events
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BookingsPage;
