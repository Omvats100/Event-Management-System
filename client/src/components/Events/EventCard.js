import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, Users } from 'lucide-react';
import { formatShortDate, formatCurrency, getCategoryColor, truncateText } from '../../utils/helpers';
import './EventCard.css';

const EventCard = ({ event }) => {
    const categoryStyle = getCategoryColor(event.category);
    const available = event.totalCapacity - event.bookedCount;
    const isSoldOut = available <= 0;

    return (
        <Link to={`/events/${event._id}`} className="event-card">
            <div className="event-card-image">
                <img
                    src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop'}
                    alt={event.title}
                />
                <div
                    className="event-category"
                    style={{ backgroundColor: categoryStyle.bg, color: categoryStyle.text }}
                >
                    {event.category}
                </div>
                {isSoldOut && (
                    <div className="sold-out-badge">Sold Out</div>
                )}
                {event.isFeatured && (
                    <div className="featured-badge">Featured</div>
                )}
            </div>

            <div className="event-card-content">
                <h3 className="event-title">{truncateText(event.title, 50)}</h3>

                <div className="event-meta">
                    <div className="meta-item">
                        <Calendar size={14} />
                        <span>{formatShortDate(event.date)}</span>
                    </div>
                    <div className="meta-item">
                        <Clock size={14} />
                        <span>{event.startTime}</span>
                    </div>
                </div>

                <div className="event-location">
                    <MapPin size={14} />
                    <span>{event.venue?.city || 'TBA'}</span>
                </div>

                <div className="event-card-footer">
                    <div className="event-price">
                        {event.ticketTypes && event.ticketTypes.length > 0 ? (
                            <>
                                <span className="price-label">From</span>
                                <span className="price-value">
                                    {formatCurrency(Math.min(...event.ticketTypes.map(t => t.price)))}
                                </span>
                            </>
                        ) : (
                            <span className="price-value">Free</span>
                        )}
                    </div>

                    <div className={`event-availability ${isSoldOut ? 'sold-out' : available < 20 ? 'low' : ''}`}>
                        <Users size={14} />
                        <span>{isSoldOut ? 'Sold Out' : `${available} left`}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default EventCard;
