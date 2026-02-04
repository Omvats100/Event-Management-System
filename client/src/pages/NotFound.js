import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft } from 'lucide-react';
import './NotFound.css';

const NotFound = () => {
    return (
        <div className="not-found-page">
            <motion.div
                className="not-found-content"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="error-code">404</div>
                <h1>Page Not Found</h1>
                <p>
                    Oops! The page you're looking for doesn't exist or has been moved.
                    Let's get you back on track.
                </p>

                <div className="not-found-actions">
                    <Link to="/" className="btn btn-primary">
                        <Home size={18} />
                        Back to Home
                    </Link>
                    <Link to="/events" className="btn btn-outline">
                        <Search size={18} />
                        Browse Events
                    </Link>
                </div>

                <div className="quick-links">
                    <h3>Popular Pages</h3>
                    <ul>
                        <li><Link to="/events">All Events</Link></li>
                        <li><Link to="/events?category=music">Music Events</Link></li>
                        <li><Link to="/events?category=sports">Sports Events</Link></li>
                        <li><Link to="/login">Login</Link></li>
                        <li><Link to="/register">Create Account</Link></li>
                    </ul>
                </div>
            </motion.div>
        </div>
    );
};

export default NotFound;
