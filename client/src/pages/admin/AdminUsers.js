import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    Search,
    Filter,
    Shield,
    Mail,
    Ban,
    Loader,
    ChevronLeft,
    ChevronRight,
    Calendar,
    UserCheck,
    UserX,
    MoreVertical
} from 'lucide-react';
import api from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './AdminUsers.css';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        admins: 0
    });

    const roles = ['all', 'user', 'admin'];

    useEffect(() => {
        fetchUsers();
    }, [currentPage, roleFilter]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: currentPage,
                limit: 10
            });

            if (roleFilter !== 'all') params.append('role', roleFilter);
            if (searchTerm) params.append('search', searchTerm);

            const response = await api.get(`/admin/users?${params}`);
            setUsers(response.data.data || []);
            setTotalPages(response.data.pagination?.pages || 1);

            // Calculate stats
            const allUsers = response.data.data || [];
            setStats({
                total: response.data.pagination?.total || allUsers.length,
                active: allUsers.filter(u => u.isActive !== false).length,
                admins: allUsers.filter(u => u.role === 'admin').length
            });
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchUsers();
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.put(`/admin/users/${userId}`, { role: newRole });
            toast.success('User role updated');
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update role');
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        try {
            await api.put(`/admin/users/${userId}`, { isActive: !currentStatus });
            toast.success(`User ${currentStatus ? 'deactivated' : 'activated'}`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    return (
        <div className="admin-users">
            <div className="page-header">
                <div>
                    <h1><Users size={28} /> User Management</h1>
                    <p>Manage user accounts and permissions</p>
                </div>
            </div>

            {/* Stats */}
            <div className="user-stats">
                <div className="stat-card">
                    <Users size={24} />
                    <div>
                        <span className="stat-value">{stats.total}</span>
                        <span className="stat-label">Total Users</span>
                    </div>
                </div>
                <div className="stat-card">
                    <UserCheck size={24} />
                    <div>
                        <span className="stat-value">{stats.active}</span>
                        <span className="stat-label">Active Users</span>
                    </div>
                </div>
                <div className="stat-card">
                    <Shield size={24} />
                    <div>
                        <span className="stat-value">{stats.admins}</span>
                        <span className="stat-label">Admins</span>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <form onSubmit={handleSearch} className="search-form">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </form>

                <div className="filter-group">
                    <Filter size={18} />
                    <select
                        value={roleFilter}
                        onChange={(e) => {
                            setRoleFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                    >
                        {roles.map(role => (
                            <option key={role} value={role}>
                                {role === 'all' ? 'All Roles' : role.charAt(0).toUpperCase() + role.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Users Table */}
            <div className="users-table-container">
                {loading ? (
                    <div className="loading-state">
                        <Loader className="spinner" size={32} />
                        <p>Loading users...</p>
                    </div>
                ) : users.length === 0 ? (
                    <div className="empty-state">
                        <Users size={48} />
                        <h3>No Users Found</h3>
                        <p>No users match your search criteria</p>
                    </div>
                ) : (
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Joined</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <motion.tr
                                    key={user._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    <td>
                                        <div className="user-cell">
                                            <div className="user-avatar">
                                                {user.avatar ? (
                                                    <img src={user.avatar} alt={user.name} />
                                                ) : (
                                                    <span>{user.name?.charAt(0).toUpperCase()}</span>
                                                )}
                                            </div>
                                            <strong>{user.name}</strong>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="email-cell">
                                            <Mail size={14} />
                                            {user.email}
                                        </div>
                                    </td>
                                    <td>
                                        <select
                                            className={`role-select role-${user.role}`}
                                            value={user.role}
                                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                        >
                                            <option value="user">User</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </td>
                                    <td>
                                        <div className="date-cell">
                                            <Calendar size={14} />
                                            {formatDate(user.createdAt)}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${user.isActive !== false ? 'active' : 'inactive'}`}>
                                            {user.isActive !== false ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="actions-cell">
                                            <button
                                                className={`action-btn ${user.isActive !== false ? 'deactivate' : 'activate'}`}
                                                title={user.isActive !== false ? 'Deactivate' : 'Activate'}
                                                onClick={() => handleToggleStatus(user._id, user.isActive !== false)}
                                            >
                                                {user.isActive !== false ? <UserX size={16} /> : <UserCheck size={16} />}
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
            {!loading && users.length > 0 && (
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
        </div>
    );
};

export default AdminUsers;
