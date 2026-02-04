import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X, Calendar as CalendarIcon, MapPin, SlidersHorizontal } from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import api from '../utils/api';
import EventCard from '../components/Events/EventCard';
import LoadingSpinner from '../components/LoadingSpinner';
import './EventsPage.css';

const categories = [
    { id: 'all', name: 'All Events' },
    { id: 'concert', name: 'Concerts' },
    { id: 'conference', name: 'Conferences' },
    { id: 'workshop', name: 'Workshops' },
    { id: 'sports', name: 'Sports' },
    { id: 'theater', name: 'Theater' },
    { id: 'festival', name: 'Festivals' },
    { id: 'meetup', name: 'Meetups' },
    { id: 'other', name: 'Other' }
];

const EventsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);

    const [filters, setFilters] = useState({
        search: searchParams.get('search') || '',
        category: searchParams.get('category') || 'all',
        city: searchParams.get('city') || '',
        date: searchParams.get('date') || '',
        sortBy: searchParams.get('sortBy') || 'date',
        order: searchParams.get('order') || 'asc'
    });

    useEffect(() => {
        fetchEvents();
    }, [currentPage, searchParams]);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('page', currentPage);
            params.append('limit', 12);

            if (filters.search) params.append('search', filters.search);
            if (filters.category && filters.category !== 'all') params.append('category', filters.category);
            if (filters.city) params.append('city', filters.city);
            if (filters.date) params.append('date', filters.date);
            params.append('sortBy', filters.sortBy);
            params.append('order', filters.order);

            const res = await api.get(`/events?${params.toString()}`);
            setEvents(res.data.events);
            setTotalPages(res.data.totalPages);
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const applyFilters = () => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value && value !== 'all') {
                params.set(key, value);
            }
        });
        setSearchParams(params);
        setCurrentPage(1);
        setShowFilters(false);
    };

    const clearFilters = () => {
        setFilters({
            search: '',
            category: 'all',
            city: '',
            date: '',
            sortBy: 'date',
            order: 'asc'
        });
        setSearchParams({});
        setCurrentPage(1);
    };

    const handleDateSelect = (date) => {
        const formattedDate = date.toISOString().split('T')[0];
        handleFilterChange('date', formattedDate);
        setShowCalendar(false);
    };

    return (
        <div className="events-page">
            <div className="container">
                {/* Header */}
                <div className="events-header">
                    <h1 className="page-title">Discover Events</h1>
                    <p className="page-subtitle">Find your next unforgettable experience</p>
                </div>

                {/* Search and Filters Bar */}
                <div className="filters-bar">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Search events..."
                            value={filters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                        />
                    </div>

                    <div className="filter-actions">
                        <button
                            className={`filter-btn ${showCalendar ? 'active' : ''}`}
                            onClick={() => setShowCalendar(!showCalendar)}
                        >
                            <CalendarIcon size={18} />
                            <span className="hide-mobile">Date</span>
                            {filters.date && <span className="filter-badge">1</span>}
                        </button>

                        <button
                            className={`filter-btn ${showFilters ? 'active' : ''}`}
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            <SlidersHorizontal size={18} />
                            <span className="hide-mobile">Filters</span>
                        </button>

                        <button className="btn btn-primary" onClick={applyFilters}>
                            Search
                        </button>
                    </div>
                </div>

                {/* Calendar Dropdown */}
                {showCalendar && (
                    <div className="calendar-dropdown">
                        <Calendar
                            onChange={handleDateSelect}
                            value={filters.date ? new Date(filters.date) : null}
                            minDate={new Date()}
                        />
                    </div>
                )}

                {/* Filters Panel */}
                {showFilters && (
                    <div className="filters-panel">
                        <div className="filters-grid">
                            <div className="filter-group">
                                <label>Category</label>
                                <select
                                    value={filters.category}
                                    onChange={(e) => handleFilterChange('category', e.target.value)}
                                >
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="filter-group">
                                <label>City</label>
                                <input
                                    type="text"
                                    placeholder="Enter city..."
                                    value={filters.city}
                                    onChange={(e) => handleFilterChange('city', e.target.value)}
                                />
                            </div>

                            <div className="filter-group">
                                <label>Sort By</label>
                                <select
                                    value={filters.sortBy}
                                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                                >
                                    <option value="date">Date</option>
                                    <option value="title">Name</option>
                                    <option value="createdAt">Recently Added</option>
                                </select>
                            </div>

                            <div className="filter-group">
                                <label>Order</label>
                                <select
                                    value={filters.order}
                                    onChange={(e) => handleFilterChange('order', e.target.value)}
                                >
                                    <option value="asc">Ascending</option>
                                    <option value="desc">Descending</option>
                                </select>
                            </div>
                        </div>

                        <div className="filter-actions-bottom">
                            <button className="btn btn-ghost" onClick={clearFilters}>
                                Clear All
                            </button>
                            <button className="btn btn-primary" onClick={applyFilters}>
                                Apply Filters
                            </button>
                        </div>
                    </div>
                )}

                {/* Active Filters */}
                {(filters.category !== 'all' || filters.city || filters.date) && (
                    <div className="active-filters">
                        {filters.category !== 'all' && (
                            <span className="filter-tag">
                                {categories.find(c => c.id === filters.category)?.name}
                                <button onClick={() => handleFilterChange('category', 'all')}>
                                    <X size={14} />
                                </button>
                            </span>
                        )}
                        {filters.city && (
                            <span className="filter-tag">
                                <MapPin size={14} /> {filters.city}
                                <button onClick={() => handleFilterChange('city', '')}>
                                    <X size={14} />
                                </button>
                            </span>
                        )}
                        {filters.date && (
                            <span className="filter-tag">
                                <CalendarIcon size={14} /> {new Date(filters.date).toLocaleDateString()}
                                <button onClick={() => handleFilterChange('date', '')}>
                                    <X size={14} />
                                </button>
                            </span>
                        )}
                        <button className="clear-all-btn" onClick={clearFilters}>
                            Clear All
                        </button>
                    </div>
                )}

                {/* Events Grid */}
                {loading ? (
                    <LoadingSpinner />
                ) : events.length > 0 ? (
                    <>
                        <div className="events-count">
                            Showing {events.length} events
                        </div>
                        <div className="events-grid">
                            {events.map(event => (
                                <EventCard key={event._id} event={event} />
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
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1}
                                        className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                        onClick={() => setCurrentPage(i + 1)}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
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
                        <CalendarIcon size={64} className="empty-state-icon" />
                        <h3 className="empty-state-title">No events found</h3>
                        <p className="empty-state-text">
                            Try adjusting your filters or search for something different
                        </p>
                        <button className="btn btn-primary" onClick={clearFilters}>
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EventsPage;
