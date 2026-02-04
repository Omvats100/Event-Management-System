import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Calendar,
    Search,
    Filter,
    Plus,
    Edit,
    Trash2,
    Eye,
    MoreVertical,
    MapPin,
    Clock,
    Ticket,
    Loader,
    AlertCircle,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import api from '../../utils/api';
import { formatDate, formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './AdminEvents.css';

const AdminEvents = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [eventToDelete, setEventToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const categories = ['all', 'music', 'sports', 'arts', 'food', 'technology', 'business', 'other'];
    const statuses = ['all', 'draft', 'published', 'cancelled', 'completed'];

    useEffect(() => {
        fetchEvents();
    }, [currentPage, statusFilter, categoryFilter]);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: currentPage,
                limit: 10
            });

            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (categoryFilter !== 'all') params.append('category', categoryFilter);
            if (searchTerm) params.append('search', searchTerm);

            const response = await api.get(`/admin/events?${params}`);
            setEvents(response.data.data || []);
            setTotalPages(response.data.pagination?.pages || 1);
        } catch (error) {
            toast.error('Failed to load events');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchEvents();
    };

    const handleDelete = async () => {
        if (!eventToDelete) return;

        setDeleting(true);
        try {
            await api.delete(`/events/${eventToDelete._id}`);
            toast.success('Event deleted successfully');
            setShowDeleteModal(false);
            setEventToDelete(null);
            fetchEvents();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete event');
        } finally {
            setDeleting(false);
        }
    };

    const handleStatusChange = async (eventId, newStatus) => {
        try {
            await api.put(`/events/${eventId}`, { status: newStatus });
            toast.success('Event status updated');
            fetchEvents();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const getTicketsSold = (event) => {
        if (!event.tickets) return { sold: 0, total: 0 };
        const sold = event.tickets.reduce((sum, t) => sum + (t.sold || 0), 0);
        const total = event.tickets.reduce((sum, t) => sum + t.quantity, 0);
        return { sold, total };
    };

    return (
        <div className="admin-events">
            <div className="page-header">
                <div>
                    <h1><Calendar size={28} /> Events Management</h1>
                    <p>Manage and organize all your events</p>
                </div>
                <Link to="/admin/events/create" className="btn btn-primary">
                    <Plus size={18} />
                    Create Event
                </Link>
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <form onSubmit={handleSearch} className="search-form">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search events..."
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

                <div className="filter-group">
                    <select
                        value={categoryFilter}
                        onChange={(e) => {
                            setCategoryFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>
                                {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Events Table */}
            <div className="events-table-container">
                {loading ? (
                    <div className="loading-state">
                        <Loader className="spinner" size={32} />
                        <p>Loading events...</p>
                    </div>
                ) : events.length === 0 ? (
                    <div className="empty-state">
                        <Calendar size={48} />
                        <h3>No Events Found</h3>
                        <p>Create your first event to get started</p>
                        <Link to="/admin/events/create" className="btn btn-primary">
                            <Plus size={18} />
                            Create Event
                        </Link>
                    </div>
                ) : (
                    <table className="events-table">
                        <thead>
                            <tr>
                                <th>Event</th>
                                <th>Date</th>
                                <th>Category</th>
                                <th>Tickets</th>
                                <th>Revenue</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map((event) => {
                                const ticketInfo = getTicketsSold(event);
                                return (
                                    <motion.tr
                                        key={event._id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        <td>
                                            <div className="event-cell">
                                                <img
                                                    src={event.images?.[0] || '/placeholder-event.jpg'}
                                                    alt={event.title}
                                                />
                                                <div>
                                                    <strong>{event.title}</strong>
                                                    <span><MapPin size={12} /> {event.venue?.name}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="date-cell">
                                                <Clock size={14} />
                                                {formatDate(event.startDate)}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="category-badge">{event.category}</span>
                                        </td>
                                        <td>
                                            <div className="tickets-cell">
                                                <Ticket size={14} />
                                                {ticketInfo.sold} / {ticketInfo.total}
                                            </div>
                                        </td>
                                        <td>
                                            <strong>{formatCurrency(event.revenue || 0)}</strong>
                                        </td>
                                        <td>
                                            <select
                                                className={`status-select status-${event.status}`}
                                                value={event.status}
                                                onChange={(e) => handleStatusChange(event._id, e.target.value)}
                                            >
                                                <option value="draft">Draft</option>
                                                <option value="published">Published</option>
                                                <option value="cancelled">Cancelled</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </td>
                                        <td>
                                            <div className="actions-cell">
                                                <Link
                                                    to={`/events/${event._id}`}
                                                    className="action-btn"
                                                    title="View"
                                                >
                                                    <Eye size={16} />
                                                </Link>
                                                <Link
                                                    to={`/admin/events/${event._id}/edit`}
                                                    className="action-btn"
                                                    title="Edit"
                                                >
                                                    <Edit size={16} />
                                                </Link>
                                                <button
                                                    className="action-btn delete"
                                                    title="Delete"
                                                    onClick={() => {
                                                        setEventToDelete(event);
                                                        setShowDeleteModal(true);
                                                    }}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {!loading && events.length > 0 && (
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

            {/* Delete Modal */}
            {showDeleteModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
                    <motion.div
                        className="modal"
                        onClick={e => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-icon danger">
                            <AlertCircle size={32} />
                        </div>
                        <h3>Delete Event</h3>
                        <p>Are you sure you want to delete "{eventToDelete?.title}"? This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button
                                className="btn btn-outline"
                                onClick={() => setShowDeleteModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                {deleting ? <Loader className="spinner" size={18} /> : null}
                                Delete Event
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AdminEvents;
