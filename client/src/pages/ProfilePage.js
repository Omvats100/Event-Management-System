import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Camera,
    Edit2,
    Save,
    X,
    Lock,
    Eye,
    EyeOff,
    Ticket,
    Bell,
    Shield,
    Loader
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import './ProfilePage.css';

const ProfilePage = () => {
    const { user, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [stats, setStats] = useState({
        totalBookings: 0,
        upcomingEvents: 0,
        pastEvents: 0
    });

    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        location: ''
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        bookingConfirmations: true,
        eventReminders: true,
        promotionalEmails: false
    });

    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                location: user.location || ''
            });
        }
        fetchStats();
    }, [user]);

    const fetchStats = async () => {
        try {
            const response = await api.get('/bookings/my-bookings');
            const bookings = response.data.data;
            const now = new Date();

            setStats({
                totalBookings: bookings.length,
                upcomingEvents: bookings.filter(b => new Date(b.event?.startDate) > now && b.status === 'confirmed').length,
                pastEvents: bookings.filter(b => new Date(b.event?.startDate) <= now).length
            });
        } catch (error) {
            console.error('Failed to fetch stats');
        }
    };

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleNotificationChange = (e) => {
        const { name, checked } = e.target;
        setNotificationSettings(prev => ({ ...prev, [name]: checked }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.put('/auth/profile', {
                name: profileData.name,
                phone: profileData.phone,
                location: profileData.location
            });

            updateUser(response.data.data);
            setEditing(false);
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            await api.put('/auth/password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
            toast.success('Password updated successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.put('/auth/notifications', notificationSettings);
            toast.success('Notification preferences saved');
        } catch (error) {
            toast.error('Failed to save preferences');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'notifications', label: 'Notifications', icon: Bell }
    ];

    return (
        <div className="profile-page">
            <div className="container">
                <motion.div
                    className="profile-header"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="profile-avatar-section">
                        <div className="avatar-wrapper">
                            <div className="avatar">
                                {user?.avatar ? (
                                    <img src={user.avatar} alt={user.name} />
                                ) : (
                                    <span>{user?.name?.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <button className="avatar-edit">
                                <Camera size={14} />
                            </button>
                        </div>
                        <div className="profile-info">
                            <h1>{user?.name}</h1>
                            <p>{user?.email}</p>
                            <span className="member-since">
                                Member since {formatDate(user?.createdAt)}
                            </span>
                        </div>
                    </div>

                    <div className="profile-stats">
                        <div className="stat-card">
                            <Ticket size={24} />
                            <div>
                                <span className="stat-value">{stats.totalBookings}</span>
                                <span className="stat-label">Total Bookings</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <Calendar size={24} />
                            <div>
                                <span className="stat-value">{stats.upcomingEvents}</span>
                                <span className="stat-label">Upcoming Events</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <Shield size={24} />
                            <div>
                                <span className="stat-value capitalize">{user?.role}</span>
                                <span className="stat-label">Account Type</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div className="profile-content">
                    <div className="profile-tabs">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <tab.icon size={18} />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <motion.div
                        className="tab-content"
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {activeTab === 'profile' && (
                            <div className="profile-form-section">
                                <div className="section-header">
                                    <h2>Personal Information</h2>
                                    {!editing && (
                                        <button
                                            className="btn btn-outline btn-sm"
                                            onClick={() => setEditing(true)}
                                        >
                                            <Edit2 size={16} />
                                            Edit
                                        </button>
                                    )}
                                </div>

                                <form onSubmit={handleProfileSubmit}>
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>
                                                <User size={16} />
                                                Full Name
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={profileData.name}
                                                onChange={handleProfileChange}
                                                disabled={!editing}
                                                placeholder="Your full name"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>
                                                <Mail size={16} />
                                                Email Address
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={profileData.email}
                                                disabled
                                                className="disabled"
                                            />
                                            <span className="form-hint">Email cannot be changed</span>
                                        </div>

                                        <div className="form-group">
                                            <label>
                                                <Phone size={16} />
                                                Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={profileData.phone}
                                                onChange={handleProfileChange}
                                                disabled={!editing}
                                                placeholder="Your phone number"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>
                                                <MapPin size={16} />
                                                Location
                                            </label>
                                            <input
                                                type="text"
                                                name="location"
                                                value={profileData.location}
                                                onChange={handleProfileChange}
                                                disabled={!editing}
                                                placeholder="City, Country"
                                            />
                                        </div>
                                    </div>

                                    {editing && (
                                        <div className="form-actions">
                                            <button
                                                type="button"
                                                className="btn btn-outline"
                                                onClick={() => {
                                                    setEditing(false);
                                                    setProfileData({
                                                        name: user?.name || '',
                                                        email: user?.email || '',
                                                        phone: user?.phone || '',
                                                        location: user?.location || ''
                                                    });
                                                }}
                                            >
                                                <X size={16} />
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <Loader className="spinner" size={16} />
                                                ) : (
                                                    <Save size={16} />
                                                )}
                                                Save Changes
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="security-section">
                                <div className="section-header">
                                    <h2>Change Password</h2>
                                </div>

                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="form-group">
                                        <label>Current Password</label>
                                        <div className="password-input">
                                            <input
                                                type={showCurrentPassword ? 'text' : 'password'}
                                                name="currentPassword"
                                                value={passwordData.currentPassword}
                                                onChange={handlePasswordChange}
                                                placeholder="Enter current password"
                                            />
                                            <button
                                                type="button"
                                                className="password-toggle"
                                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            >
                                                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>New Password</label>
                                        <div className="password-input">
                                            <input
                                                type={showNewPassword ? 'text' : 'password'}
                                                name="newPassword"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordChange}
                                                placeholder="Enter new password"
                                            />
                                            <button
                                                type="button"
                                                className="password-toggle"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                            >
                                                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                        <span className="form-hint">Minimum 6 characters</span>
                                    </div>

                                    <div className="form-group">
                                        <label>Confirm New Password</label>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            value={passwordData.confirmPassword}
                                            onChange={handlePasswordChange}
                                            placeholder="Confirm new password"
                                        />
                                    </div>

                                    <div className="form-actions">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading || !passwordData.currentPassword || !passwordData.newPassword}
                                        >
                                            {loading ? (
                                                <Loader className="spinner" size={16} />
                                            ) : (
                                                <Lock size={16} />
                                            )}
                                            Update Password
                                        </button>
                                    </div>
                                </form>

                                <div className="security-info">
                                    <h3>Security Tips</h3>
                                    <ul>
                                        <li>Use a strong password with at least 8 characters</li>
                                        <li>Include uppercase, lowercase, numbers, and symbols</li>
                                        <li>Don't reuse passwords from other sites</li>
                                        <li>Change your password regularly</li>
                                    </ul>
                                </div>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="notifications-section">
                                <div className="section-header">
                                    <h2>Notification Preferences</h2>
                                </div>

                                <form onSubmit={handleNotificationSubmit}>
                                    <div className="notification-options">
                                        <div className="notification-option">
                                            <div className="option-info">
                                                <h4>Email Notifications</h4>
                                                <p>Receive notifications via email</p>
                                            </div>
                                            <label className="toggle-switch">
                                                <input
                                                    type="checkbox"
                                                    name="emailNotifications"
                                                    checked={notificationSettings.emailNotifications}
                                                    onChange={handleNotificationChange}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                        </div>

                                        <div className="notification-option">
                                            <div className="option-info">
                                                <h4>Booking Confirmations</h4>
                                                <p>Get notified when your booking is confirmed</p>
                                            </div>
                                            <label className="toggle-switch">
                                                <input
                                                    type="checkbox"
                                                    name="bookingConfirmations"
                                                    checked={notificationSettings.bookingConfirmations}
                                                    onChange={handleNotificationChange}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                        </div>

                                        <div className="notification-option">
                                            <div className="option-info">
                                                <h4>Event Reminders</h4>
                                                <p>Receive reminders before your events</p>
                                            </div>
                                            <label className="toggle-switch">
                                                <input
                                                    type="checkbox"
                                                    name="eventReminders"
                                                    checked={notificationSettings.eventReminders}
                                                    onChange={handleNotificationChange}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                        </div>

                                        <div className="notification-option">
                                            <div className="option-info">
                                                <h4>Promotional Emails</h4>
                                                <p>Receive updates about new events and offers</p>
                                            </div>
                                            <label className="toggle-switch">
                                                <input
                                                    type="checkbox"
                                                    name="promotionalEmails"
                                                    checked={notificationSettings.promotionalEmails}
                                                    onChange={handleNotificationChange}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="form-actions">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <Loader className="spinner" size={16} />
                                            ) : (
                                                <Save size={16} />
                                            )}
                                            Save Preferences
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
