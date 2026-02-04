import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Search, Calendar, MapPin, ArrowRight, Star,
    Music, Users, Briefcase, Trophy, Theater, PartyPopper
} from 'lucide-react';
import api from '../utils/api';
import EventCard from '../components/Events/EventCard';
import LoadingSpinner from '../components/LoadingSpinner';
import './HomePage.css';

const categories = [
    { id: 'concert', name: 'Concerts', icon: Music, color: '#F59E0B' },
    { id: 'conference', name: 'Conferences', icon: Briefcase, color: '#3B82F6' },
    { id: 'workshop', name: 'Workshops', icon: Users, color: '#10B981' },
    { id: 'sports', name: 'Sports', icon: Trophy, color: '#EF4444' },
    { id: 'theater', name: 'Theater', icon: Theater, color: '#8B5CF6' },
    { id: 'festival', name: 'Festivals', icon: PartyPopper, color: '#EC4899' }
];

const HomePage = () => {
    const [featuredEvents, setFeaturedEvents] = useState([]);
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const [featuredRes, upcomingRes] = await Promise.all([
                api.get('/events/featured'),
                api.get('/events?limit=8&sortBy=date&order=asc')
            ]);
            setFeaturedEvents(featuredRes.data.events);
            setUpcomingEvents(upcomingRes.data.events);
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            window.location.href = `/events?search=${encodeURIComponent(searchQuery)}`;
        }
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-background">
                    <div className="hero-overlay"></div>
                </div>
                <div className="hero-content container">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="hero-text"
                    >
                        <h1 className="hero-title">
                            Discover Amazing <span className="gradient-text">Events</span> Near You
                        </h1>
                        <p className="hero-subtitle">
                            Find and book tickets for concerts, conferences, workshops, and more.
                            Your next unforgettable experience is just a click away.
                        </p>
                    </motion.div>

                    <motion.form
                        className="hero-search"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        onSubmit={handleSearch}
                    >
                        <div className="search-input-wrapper">
                            <Search className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search for events, artists, venues..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="hero-search-input"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary btn-lg">
                            Search Events
                        </button>
                    </motion.form>

                    <motion.div
                        className="hero-stats"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <div className="stat-item">
                            <span className="stat-number">10K+</span>
                            <span className="stat-label">Events</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-number">50K+</span>
                            <span className="stat-label">Happy Customers</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-number">100+</span>
                            <span className="stat-label">Cities</span>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="categories-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Browse by Category</h2>
                        <p className="section-subtitle">Explore events that match your interests</p>
                    </div>
                    <div className="categories-grid">
                        {categories.map((category, index) => (
                            <motion.div
                                key={category.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: index * 0.1 }}
                                viewport={{ once: true }}
                            >
                                <Link
                                    to={`/events?category=${category.id}`}
                                    className="category-card"
                                    style={{ '--category-color': category.color }}
                                >
                                    <div className="category-icon" style={{ backgroundColor: `${category.color}20` }}>
                                        <category.icon size={28} style={{ color: category.color }} />
                                    </div>
                                    <span className="category-name">{category.name}</span>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Events */}
            {featuredEvents.length > 0 && (
                <section className="featured-section">
                    <div className="container">
                        <div className="section-header">
                            <div>
                                <h2 className="section-title">Featured Events</h2>
                                <p className="section-subtitle">Don't miss out on these amazing experiences</p>
                            </div>
                            <Link to="/events?featured=true" className="btn btn-secondary">
                                View All <ArrowRight size={16} />
                            </Link>
                        </div>

                        {loading ? (
                            <LoadingSpinner />
                        ) : (
                            <div className="events-grid">
                                {featuredEvents.map((event, index) => (
                                    <motion.div
                                        key={event._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: index * 0.1 }}
                                        viewport={{ once: true }}
                                    >
                                        <EventCard event={event} />
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Upcoming Events */}
            <section className="upcoming-section">
                <div className="container">
                    <div className="section-header">
                        <div>
                            <h2 className="section-title">Upcoming Events</h2>
                            <p className="section-subtitle">Book your tickets before they sell out</p>
                        </div>
                        <Link to="/events" className="btn btn-secondary">
                            Browse All <ArrowRight size={16} />
                        </Link>
                    </div>

                    {loading ? (
                        <LoadingSpinner />
                    ) : (
                        <div className="events-grid">
                            {upcomingEvents.map((event, index) => (
                                <motion.div
                                    key={event._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                >
                                    <EventCard event={event} />
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Create Your Own Event?</h2>
                        <p>Join thousands of event organizers who trust EventHub</p>
                        <Link to="/register" className="btn btn-primary btn-lg">
                            Get Started Free
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
