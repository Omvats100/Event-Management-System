import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Menu, X, User, LogOut, Ticket, Calendar,
    Bell, Settings, LayoutDashboard, ChevronDown
} from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
        setIsDropdownOpen(false);
        setIsMenuOpen(false);
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    <Calendar className="logo-icon" />
                    <span className="logo-text">EventHub</span>
                </Link>

                <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
                    <Link
                        to="/"
                        className={`nav-link ${isActive('/') ? 'active' : ''}`}
                        onClick={() => setIsMenuOpen(false)}
                    >
                        Home
                    </Link>
                    <Link
                        to="/events"
                        className={`nav-link ${isActive('/events') ? 'active' : ''}`}
                        onClick={() => setIsMenuOpen(false)}
                    >
                        Events
                    </Link>

                    {isAuthenticated ? (
                        <>
                            <Link
                                to="/bookings"
                                className={`nav-link ${isActive('/bookings') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                My Bookings
                            </Link>

                            {isAdmin && (
                                <Link
                                    to="/admin"
                                    className={`nav-link admin-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <LayoutDashboard size={16} />
                                    Admin
                                </Link>
                            )}

                            <div className="nav-dropdown">
                                <button
                                    className="nav-dropdown-toggle"
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                >
                                    <div className="user-avatar">
                                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <span className="user-name hide-mobile">{user?.name}</span>
                                    <ChevronDown size={16} />
                                </button>

                                {isDropdownOpen && (
                                    <div className="dropdown-menu">
                                        <div className="dropdown-header">
                                            <div className="dropdown-user-info">
                                                <span className="dropdown-user-name">{user?.name}</span>
                                                <span className="dropdown-user-email">{user?.email}</span>
                                            </div>
                                        </div>
                                        <div className="dropdown-divider"></div>
                                        <Link
                                            to="/profile"
                                            className="dropdown-item"
                                            onClick={() => setIsDropdownOpen(false)}
                                        >
                                            <User size={16} />
                                            Profile
                                        </Link>
                                        <Link
                                            to="/bookings"
                                            className="dropdown-item"
                                            onClick={() => setIsDropdownOpen(false)}
                                        >
                                            <Ticket size={16} />
                                            My Bookings
                                        </Link>
                                        <div className="dropdown-divider"></div>
                                        <button className="dropdown-item logout" onClick={handleLogout}>
                                            <LogOut size={16} />
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="auth-buttons">
                            <Link
                                to="/login"
                                className="btn btn-ghost"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="btn btn-primary"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                <button
                    className="navbar-toggle"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Overlay for mobile menu */}
            {isMenuOpen && (
                <div
                    className="navbar-overlay"
                    onClick={() => setIsMenuOpen(false)}
                ></div>
            )}
        </nav>
    );
};

export default Navbar;
