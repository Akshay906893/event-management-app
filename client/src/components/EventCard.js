import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi';
import { formatDate, formatTime, isEventPast } from '../utils/dateUtils';

const EventCard = ({ event }) => {
  const navigate = useNavigate();

  const getSeatsClass = () => {
    if (event.availableSeats === 0) return 'seats-full';
    if (event.availableSeats <= event.capacity * 0.2) return 'seats-low';
    return 'seats-available';
  };

  const getSeatsText = () => {
    if (event.availableSeats === 0) return 'Sold Out';
    if (event.availableSeats === 1) return '1 seat left';
    return `${event.availableSeats} seats left`;
  };

  const isPast = isEventPast(event.dateTime);

  return (
    <div 
      className="event-card"
      onClick={() => navigate(`/events/${event._id}`)}
    >
      <div 
        className="event-card-image"
        style={{
          background: event.image 
            ? `url(${event.image}) center/cover` 
            : 'linear-gradient(135deg, #667eea, #764ba2)'
        }}
      />
      
      <div className="event-card-content">
        <span className="event-card-category">{event.category}</span>
        
        <h3 className="event-card-title">{event.name}</h3>
        
        <div className="event-card-info">
          <FiCalendar />
          <span>{formatDate(event.dateTime)}</span>
        </div>
        
        <div className="event-card-info">
          <FiMapPin />
          <span>{event.location}</span>
        </div>
        
        <div className="event-card-info">
          <FiUsers />
          <span>{event.organizer}</span>
        </div>
        
        <div className="event-card-seats">
          <span className={getSeatsClass()}>
            {isPast ? 'Event Ended' : getSeatsText()}
          </span>
          {!isPast && (
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              {formatTime(event.dateTime)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventCard;
