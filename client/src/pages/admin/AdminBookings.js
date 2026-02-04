import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Ticket,
    Search,
    Filter,
    Eye,
    Download,
    Mail,
    XCircle,
    Loader,
    ChevronLeft,
    ChevronRight,
    Calendar,
    User,
    DollarSign
} from 'lucide-react';
import api from '../../utils/api';
import { formatDate, formatCurrency, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './AdminBookings.css';

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    const statuses = ['all', 'pending', 'confirmed', 'cancelled'];

    useEffect(() => {
        fetchBookings();
    }, [currentPage, statusFilter]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: currentPage,
                limit: 10
            });

            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (searchTerm) params.append('search', searchTerm);

            const response = await api.get(`/admin/bookings?${params}`);
            setBookings(response.data.data || []);
            setTotalPages(response.data.pagination?.pages || 1);
        } catch (error) {
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchBookings();
    };

    const handleStatusChange = async (bookingId, newStatus) => {
        try {
            await api.put(`/admin/bookings/${bookingId}`, { status: newStatus });
            toast.success('Booking status updated');
            fetchBookings();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleResendConfirmation = async (bookingId) => {
        try {
            await api.post(`/admin/bookings/${bookingId}/resend-confirmation`);
            toast.success('Confirmation email sent');
        } catch (error) {
            toast.error('Failed to send email');
        }
    };

    const viewBookingDetails = (booking) => {
        setSelectedBooking(booking);
        setShowDetailsModal(true);
    };

    const getTotalTickets = (booking) => {
        return booking.tickets?.reduce((sum, t) => sum + t.quantity, 0) || 0;
    };

    return (
        <div className="admin-bookings">
            <div className="page-header">
                <div>
                    <h1><Ticket size={28} /> Bookings Management</h1>
                    <p>View and manage all customer bookings</p>
                </div>
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <form onSubmit={handleSearch} className="search-form">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search by reference or customer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </form>

                <div className="filter-group">
                    <Filter size={18} />
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                    >
                        {statuses.map(status => (
                            <option key={status} value={status}>
                                {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="booking-stats">
                <div className="stat-card">
                    <Ticket size={24} />
                    <div>
                        <span className="stat-value">{bookings.length}</span>
                        <span className="stat-label">Total Shown</span>
                    </div>
                </div>
                <div className="stat-card">
                    <DollarSign size={24} />
                    <div>
                        <span className="stat-value">
                            {formatCurrency(bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0))}
                        </span>
                        <span className="stat-label">Total Revenue</span>
                    </div>
                </div>
            </div>

            {/* Bookings Table */}
            <div className="bookings-table-container">
                {loading ? (
                    <div className="loading-state">
                        <Loader className="spinner" size={32} />
                        <p>Loading bookings...</p>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="empty-state">
                        <Ticket size={48} />
                        <h3>No Bookings Found</h3>
                        <p>No bookings match your search criteria</p>
                    </div>
                ) : (
                    <table className="bookings-table">
                        <thead>
                            <tr>
                                <th>Reference</th>
                                <th>Customer</th>
                                <th>Event</th>
                                <th>Date</th>
                                <th>Tickets</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((booking) => (
                                <motion.tr
                                    key={booking._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    <td>
                                        <strong className="reference">{booking.bookingReference}</strong>
                                    </td>
                                    <td>
                                        <div className="customer-cell">
                                            <User size={16} />
                                            <div>
                                                <strong>{booking.user?.name || 'Unknown'}</strong>
                                                <span>{booking.user?.email}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="event-cell">
                                            <strong>{booking.event?.title || 'Unknown Event'}</strong>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="date-cell">
                                            <Calendar size={14} />
                                            {formatDate(booking.createdAt)}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="tickets-count">{getTotalTickets(booking)}</span>
                                    </td>
                                    <td>
                                        <strong>{formatCurrency(booking.totalAmount)}</strong>
                                    </td>
                                    <td>
                                        <select
                                            className={`status-select status-${booking.status}`}
                                            value={booking.status}
                                            onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td>
                                        <div className="actions-cell">
                                            <button
                                                className="action-btn"
                                                title="View Details"
                                                onClick={() => viewBookingDetails(booking)}
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button
                                                className="action-btn"
                                                title="Resend Confirmation"
                                                onClick={() => handleResendConfirmation(booking._id)}
                                            >
                                                <Mail size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {!loading && bookings.length > 0 && (
                <div className="pagination">
                    <button
                        className="page-btn"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft size={18} />
                        Previous
                    </button>
                    <span className="page-info">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        className="page-btn"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                    >
                        Next
                        <ChevronRight size={18} />
                    </button>
                </div>
            )}

            {/* Booking Details Modal */}
            {showDetailsModal && selectedBooking && (
                <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
                    <motion.div
                        className="modal booking-modal"
                        onClick={e => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Booking Details</h3>
                            <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="booking-details">
                            <div className="detail-section">
                                <h4>Booking Information</h4>
                                <div className="detail-grid">
                                    <div className="detail-row">
                                        <span>Reference</span>
                                        <strong>{selectedBooking.bookingReference}</strong>
                                    </div>
                                    <div className="detail-row">
                                        <span>Status</span>
                                        <span className={`status-badge status-${selectedBooking.status}`}>
                                            {selectedBooking.status}
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Booked On</span>
                                        <strong>{formatDate(selectedBooking.createdAt)}</strong>
                                    </div>
                                    <div className="detail-row">
                                        <span>Payment Status</span>
                                        <strong>{selectedBooking.paymentStatus}</strong>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h4>Customer</h4>
                                <div className="detail-grid">
                                    <div className="detail-row">
                                        <span>Name</span>
                                        <strong>{selectedBooking.user?.name}</strong>
                                    </div>
                                    <div className="detail-row">
                                        <span>Email</span>
                                        <strong>{selectedBooking.user?.email}</strong>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h4>Event</h4>
                                <div className="detail-grid">
                                    <div className="detail-row">
                                        <span>Event Name</span>
                                        <strong>{selectedBooking.event?.title}</strong>
                                    </div>
                                    <div className="detail-row">
                                        <span>Event Date</span>
                                        <strong>{formatDate(selectedBooking.event?.startDate)}</strong>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h4>Tickets</h4>
                                <div className="tickets-list">
                                    {selectedBooking.tickets?.map((ticket, index) => (
                                        <div key={index} className="ticket-item">
                                            <span>{ticket.ticketType}</span>
                                            <span>x{ticket.quantity}</span>
                                            <strong>{formatCurrency(ticket.price * ticket.quantity)}</strong>
                                        </div>
                                    ))}
                                </div>
                                <div className="total-row">
                                    <span>Total Amount</span>
                                    <strong>{formatCurrency(selectedBooking.totalAmount)}</strong>
                                </div>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn btn-outline"
                                onClick={() => setShowDetailsModal(false)}
                            >
                                Close
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => handleResendConfirmation(selectedBooking._id)}
                            >
                                <Mail size={16} />
                                Resend Confirmation
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AdminBookings;
