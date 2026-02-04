import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Ticket,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Eye,
  Plus,
  Loader,
  AlertCircle
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../../utils/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, bookingsRes, eventsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/bookings?limit=5'),
        api.get('/admin/events?limit=5')
      ]);

      setStats(statsRes.data.data);
      setRecentBookings(bookingsRes.data.data || []);
      setRecentEvents(eventsRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Chart colors
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Mock data for charts (replace with real data from API)
  const revenueData = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 5000 },
    { name: 'Apr', revenue: 4500 },
    { name: 'May', revenue: 6000 },
    { name: 'Jun', revenue: 5500 }
  ];

  const bookingsByCategory = [
    { name: 'Music', value: 35 },
    { name: 'Sports', value: 25 },
    { name: 'Arts', value: 20 },
    { name: 'Food', value: 12 },
    { name: 'Other', value: 8 }
  ];

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-state">
          <Loader className="spinner" size={48} />
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="error-state">
          <AlertCircle size={48} />
          <h2>Error Loading Dashboard</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchDashboardData}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Events',
      value: stats?.totalEvents || 0,
      icon: Calendar,
      color: 'primary',
      change: '+12%',
      positive: true
    },
    {
      title: 'Total Bookings',
      value: stats?.totalBookings || 0,
      icon: Ticket,
      color: 'success',
      change: '+8%',
      positive: true
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'warning',
      change: '+15%',
      positive: true
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue || 0),
      icon: DollarSign,
      color: 'info',
      change: '+20%',
      positive: true
    }
  ];

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div>
          <h1><LayoutDashboard size={28} /> Dashboard</h1>
          <p>Welcome back! Here's what's happening with your events.</p>
        </div>
        <Link to="/admin/events/create" className="btn btn-primary">
          <Plus size={18} />
          Create Event
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            className={`stat-card stat-${stat.color}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="stat-icon">
              <stat.icon size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">{stat.title}</span>
              <span className="stat-value">{stat.value}</span>
              <span className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                {stat.positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {stat.change} from last month
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-grid">
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3>Revenue Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  background: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3>Bookings by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={bookingsByCategory}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {bookingsByCategory.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            {bookingsByCategory.map((item, index) => (
              <div key={item.name} className="legend-item">
                <span className="legend-color" style={{ backgroundColor: COLORS[index] }}></span>
                <span>{item.name}</span>
                <span className="legend-value">{item.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <div className="recent-grid">
        {/* Recent Bookings */}
        <motion.div
          className="recent-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="card-header">
            <h3><Ticket size={20} /> Recent Bookings</h3>
            <Link to="/admin/bookings" className="view-all">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="recent-list">
            {recentBookings.length > 0 ? (
              recentBookings.map((booking) => (
                <div key={booking._id} className="recent-item">
                  <div className="item-info">
                    <strong>{booking.bookingReference}</strong>
                    <span>{booking.event?.title || 'Unknown Event'}</span>
                  </div>
                  <div className="item-meta">
                    <span className={`status-badge status-${booking.status}`}>
                      {booking.status}
                    </span>
                    <span className="amount">{formatCurrency(booking.totalAmount)}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-data">No recent bookings</p>
            )}
          </div>
        </motion.div>

        {/* Recent Events */}
        <motion.div
          className="recent-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <div className="card-header">
            <h3><Calendar size={20} /> Recent Events</h3>
            <Link to="/admin/events" className="view-all">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="recent-list">
            {recentEvents.length > 0 ? (
              recentEvents.map((event) => (
                <div key={event._id} className="recent-item">
                  <div className="item-info">
                    <strong>{event.title}</strong>
                    <span>{formatDate(event.startDate)}</span>
                  </div>
                  <div className="item-meta">
                    <span className={`status-badge status-${event.status}`}>
                      {event.status}
                    </span>
                    <Link to={`/admin/events/${event._id}/edit`} className="action-btn">
                      <Eye size={16} />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-data">No events yet</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
