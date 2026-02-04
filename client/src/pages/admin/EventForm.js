import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Calendar,
    MapPin,
    Clock,
    DollarSign,
    Image,
    Ticket,
    Plus,
    Trash2,
    Save,
    ArrowLeft,
    Loader,
    X
} from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import './EventForm.css';

const EventForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'music',
        startDate: '',
        startTime: '',
        endDate: '',
        endTime: '',
        venue: {
            name: '',
            address: '',
            city: '',
            state: '',
            country: '',
            zipCode: ''
        },
        tickets: [
            { type: 'General', price: 0, quantity: 100, description: 'General admission' }
        ],
        status: 'draft',
        isFeatured: false
    });
    const [images, setImages] = useState([]);
    const [imagePreview, setImagePreview] = useState([]);

    const categories = ['music', 'sports', 'arts', 'food', 'technology', 'business', 'health', 'other'];

    useEffect(() => {
        if (isEditing) {
            fetchEvent();
        }
    }, [id]);

    const fetchEvent = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/events/${id}`);
            const event = response.data.data;

            // Parse dates
            const startDate = new Date(event.startDate);
            const endDate = event.endDate ? new Date(event.endDate) : startDate;

            setFormData({
                title: event.title,
                description: event.description,
                category: event.category,
                startDate: startDate.toISOString().split('T')[0],
                startTime: startDate.toTimeString().slice(0, 5),
                endDate: endDate.toISOString().split('T')[0],
                endTime: endDate.toTimeString().slice(0, 5),
                venue: event.venue || {
                    name: '',
                    address: '',
                    city: '',
                    state: '',
                    country: '',
                    zipCode: ''
                },
                tickets: event.tickets || [{ type: 'General', price: 0, quantity: 100, description: '' }],
                status: event.status,
                isFeatured: event.isFeatured
            });

            if (event.images) {
                setImagePreview(event.images);
            }
        } catch (error) {
            toast.error('Failed to load event');
            navigate('/admin/events');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleVenueChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            venue: { ...prev.venue, [name]: value }
        }));
    };

    const handleTicketChange = (index, field, value) => {
        setFormData(prev => {
            const tickets = [...prev.tickets];
            tickets[index] = { ...tickets[index], [field]: value };
            return { ...prev, tickets };
        });
    };

    const addTicketType = () => {
        setFormData(prev => ({
            ...prev,
            tickets: [...prev.tickets, { type: '', price: 0, quantity: 0, description: '' }]
        }));
    };

    const removeTicketType = (index) => {
        if (formData.tickets.length <= 1) {
            toast.error('At least one ticket type is required');
            return;
        }
        setFormData(prev => ({
            ...prev,
            tickets: prev.tickets.filter((_, i) => i !== index)
        }));
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImages(prev => [...prev, ...files]);

        files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
        setImagePreview(prev => prev.filter((_, i) => i !== index));
    };

    const validateForm = () => {
        if (!formData.title.trim()) {
            toast.error('Event title is required');
            return false;
        }
        if (!formData.description.trim()) {
            toast.error('Event description is required');
            return false;
        }
        if (!formData.startDate || !formData.startTime) {
            toast.error('Start date and time are required');
            return false;
        }
        if (!formData.venue.name || !formData.venue.city) {
            toast.error('Venue name and city are required');
            return false;
        }
        for (const ticket of formData.tickets) {
            if (!ticket.type || ticket.quantity < 1) {
                toast.error('All ticket types must have a name and at least 1 quantity');
                return false;
            }
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setSaving(true);

        try {
            // Combine date and time
            const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`);
            const endDateTime = formData.endDate && formData.endTime
                ? new Date(`${formData.endDate}T${formData.endTime}`)
                : startDateTime;

            const eventData = {
                title: formData.title,
                description: formData.description,
                category: formData.category,
                startDate: startDateTime.toISOString(),
                endDate: endDateTime.toISOString(),
                venue: formData.venue,
                tickets: formData.tickets.map(t => ({
                    type: t.type,
                    price: parseFloat(t.price) || 0,
                    quantity: parseInt(t.quantity) || 0,
                    description: t.description
                })),
                status: formData.status,
                isFeatured: formData.isFeatured
            };

            let response;
            if (isEditing) {
                response = await api.put(`/events/${id}`, eventData);
                toast.success('Event updated successfully');
            } else {
                response = await api.post('/events', eventData);
                toast.success('Event created successfully');
            }

            // Upload images if any
            if (images.length > 0) {
                const imageFormData = new FormData();
                images.forEach(img => {
                    imageFormData.append('images', img);
                });

                await api.put(`/events/${response.data.data._id}/images`, imageFormData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            navigate('/admin/events');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save event');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="event-form-page">
                <div className="loading-state">
                    <Loader className="spinner" size={48} />
                    <p>Loading event...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="event-form-page">
            <div className="form-header">
                <button className="back-btn" onClick={() => navigate('/admin/events')}>
                    <ArrowLeft size={20} />
                    Back to Events
                </button>
                <h1>{isEditing ? 'Edit Event' : 'Create New Event'}</h1>
            </div>

            <form onSubmit={handleSubmit} className="event-form">
                <div className="form-grid">
                    {/* Basic Information */}
                    <motion.div
                        className="form-section"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h2><Calendar size={20} /> Basic Information</h2>

                        <div className="form-group">
                            <label>Event Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter event title"
                            />
                        </div>

                        <div className="form-group">
                            <label>Description *</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe your event"
                                rows={5}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Category</label>
                                <select name="category" value={formData.category} onChange={handleChange}>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>
                                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Status</label>
                                <select name="status" value={formData.status} onChange={handleChange}>
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group checkbox-group">
                            <label>
                                <input
                                    type="checkbox"
                                    name="isFeatured"
                                    checked={formData.isFeatured}
                                    onChange={handleChange}
                                />
                                Featured Event
                            </label>
                        </div>
                    </motion.div>

                    {/* Date & Time */}
                    <motion.div
                        className="form-section"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <h2><Clock size={20} /> Date & Time</h2>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Start Date *</label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Start Time *</label>
                                <input
                                    type="time"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>End Date</label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>End Time</label>
                                <input
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Venue */}
                    <motion.div
                        className="form-section"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h2><MapPin size={20} /> Venue Details</h2>

                        <div className="form-group">
                            <label>Venue Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.venue.name}
                                onChange={handleVenueChange}
                                placeholder="e.g., Madison Square Garden"
                            />
                        </div>

                        <div className="form-group">
                            <label>Address</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.venue.address}
                                onChange={handleVenueChange}
                                placeholder="Street address"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>City *</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.venue.city}
                                    onChange={handleVenueChange}
                                    placeholder="City"
                                />
                            </div>
                            <div className="form-group">
                                <label>State</label>
                                <input
                                    type="text"
                                    name="state"
                                    value={formData.venue.state}
                                    onChange={handleVenueChange}
                                    placeholder="State"
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Country</label>
                                <input
                                    type="text"
                                    name="country"
                                    value={formData.venue.country}
                                    onChange={handleVenueChange}
                                    placeholder="Country"
                                />
                            </div>
                            <div className="form-group">
                                <label>Zip Code</label>
                                <input
                                    type="text"
                                    name="zipCode"
                                    value={formData.venue.zipCode}
                                    onChange={handleVenueChange}
                                    placeholder="Zip Code"
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Tickets */}
                    <motion.div
                        className="form-section"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <h2><Ticket size={20} /> Ticket Types</h2>

                        {formData.tickets.map((ticket, index) => (
                            <div key={index} className="ticket-type-card">
                                <div className="ticket-header">
                                    <span>Ticket Type {index + 1}</span>
                                    <button
                                        type="button"
                                        className="remove-btn"
                                        onClick={() => removeTicketType(index)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Type Name *</label>
                                        <input
                                            type="text"
                                            value={ticket.type}
                                            onChange={(e) => handleTicketChange(index, 'type', e.target.value)}
                                            placeholder="e.g., VIP, General"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Price ($)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={ticket.price}
                                            onChange={(e) => handleTicketChange(index, 'price', e.target.value)}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Quantity *</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={ticket.quantity}
                                            onChange={(e) => handleTicketChange(index, 'quantity', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <input
                                        type="text"
                                        value={ticket.description}
                                        onChange={(e) => handleTicketChange(index, 'description', e.target.value)}
                                        placeholder="What's included with this ticket"
                                    />
                                </div>
                            </div>
                        ))}

                        <button type="button" className="add-ticket-btn" onClick={addTicketType}>
                            <Plus size={18} />
                            Add Ticket Type
                        </button>
                    </motion.div>

                    {/* Images */}
                    <motion.div
                        className="form-section"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <h2><Image size={20} /> Event Images</h2>

                        <div className="image-upload-area">
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageChange}
                                id="image-input"
                            />
                            <label htmlFor="image-input" className="upload-label">
                                <Image size={32} />
                                <span>Click to upload images</span>
                                <small>PNG, JPG up to 5MB</small>
                            </label>
                        </div>

                        {imagePreview.length > 0 && (
                            <div className="image-preview-grid">
                                {imagePreview.map((img, index) => (
                                    <div key={index} className="image-preview">
                                        <img src={img} alt={`Preview ${index + 1}`} />
                                        <button
                                            type="button"
                                            className="remove-image"
                                            onClick={() => removeImage(index)}
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                    <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => navigate('/admin/events')}
                    >
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? (
                            <>
                                <Loader className="spinner" size={18} />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                {isEditing ? 'Update Event' : 'Create Event'}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EventForm;
