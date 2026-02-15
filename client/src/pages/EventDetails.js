import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiCalendar, FiMapPin, FiUsers, FiTag, FiClock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import Loading from '../components/Loading';
import { formatDateTime, isEventPast, daysUntilEvent } from '../utils/dateUtils';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const data = await eventService.getEvent(id);
      setEvent(data.event);
    } catch (error) {
      console.error('Error loading event:', error);
      toast.error('Event not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.info('Please login to register for events');
      navigate('/login');
      return;
    }

    try {
      setActionLoading(true);
      await eventService.registerForEvent(id);
      toast.success('Successfully registered for event!');
      loadEvent(); // Reload to update availability
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to register';
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel your registration?')) {
      return;
    }

    try {
      setActionLoading(true);
      await eventService.cancelRegistration(id);
      toast.success('Registration cancelled');
      loadEvent(); // Reload to update availability
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cancel registration';
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Loading message="Loading event details..." />;
  }

  if (!event) {
    return null;
  }

  const isPast = isEventPast(event.dateTime);
  const isRegistered = event.registeredUsers?.some(u => u._id === user?.id);
  const isFull = event.availableSeats === 0;
  const daysUntil = daysUntilEvent(event.dateTime);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '3rem' }}>
      <div 
        style={{
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          height: '300px',
          display: 'flex',
          alignItems: 'center',
          color: 'white',
          marginBottom: '-100px'
        }}
      >
        <div className="container">
          <button 
            onClick={() => navigate(-1)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              marginBottom: '1rem'
            }}
          >
            ← Back
          </button>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>{event.name}</h1>
          <span className="badge badge-success" style={{ fontSize: '1rem' }}>
            {event.category}
          </span>
        </div>
      </div>

      <div className="container">
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', 
          gap: '2rem',
          gridTemplateColumns: window.innerWidth < 768 ? '1fr' : 'minmax(0, 2fr) minmax(0, 1fr)'
        }}>
          {/* Main Content */}
          <div>
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1rem' }}>About This Event</h2>
              <p style={{ lineHeight: '1.8', color: '#4b5563' }}>
                {event.description}
              </p>

              {event.tags && event.tags.length > 0 && (
                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {event.tags.map((tag, index) => (
                    <span 
                      key={index}
                      className="badge"
                      style={{ background: '#f3f4f6', color: '#374151' }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Event Info */}
            <div className="card">
              <h3 style={{ marginBottom: '1.5rem' }}>Event Details</h3>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <FiCalendar size={24} color="#667eea" />
                  <div>
                    <div style={{ fontWeight: '600' }}>Date & Time</div>
                    <div style={{ color: '#6b7280' }}>{formatDateTime(event.dateTime)}</div>
                    {!isPast && daysUntil >= 0 && (
                      <div style={{ fontSize: '0.875rem', color: '#10b981', marginTop: '0.25rem' }}>
                        {daysUntil === 0 ? 'Today!' : `${daysUntil} days away`}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <FiMapPin size={24} color="#667eea" />
                  <div>
                    <div style={{ fontWeight: '600' }}>Location</div>
                    <div style={{ color: '#6b7280' }}>{event.location}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <FiUsers size={24} color="#667eea" />
                  <div>
                    <div style={{ fontWeight: '600' }}>Organizer</div>
                    <div style={{ color: '#6b7280' }}>{event.organizer}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="card" style={{ position: 'sticky', top: '100px' }}>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#667eea' }}>
                  {event.availableSeats}
                </div>
                <div style={{ color: '#6b7280' }}>
                  seats available out of {event.capacity}
                </div>

                {!isPast && (
                  <div style={{ 
                    width: '100%', 
                    height: '8px', 
                    background: '#e5e7eb', 
                    borderRadius: '4px',
                    marginTop: '1rem',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${((event.capacity - event.availableSeats) / event.capacity) * 100}%`,
                      height: '100%',
                      background: isFull ? '#ef4444' : event.availableSeats <= event.capacity * 0.2 ? '#f59e0b' : '#10b981',
                      transition: 'width 0.3s'
                    }} />
                  </div>
                )}
              </div>

              {isPast ? (
                <div 
                  className="btn btn-secondary" 
                  style={{ width: '100%', cursor: 'not-allowed', opacity: 0.5 }}
                >
                  Event Ended
                </div>
              ) : isRegistered ? (
                <button
                  className="btn btn-danger"
                  style={{ width: '100%' }}
                  onClick={handleCancel}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Cancelling...' : 'Cancel Registration'}
                </button>
              ) : isFull ? (
                <div 
                  className="btn btn-secondary" 
                  style={{ width: '100%', cursor: 'not-allowed', opacity: 0.5 }}
                >
                  Sold Out
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={handleRegister}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Registering...' : 'Register Now'}
                </button>
              )}

              {isRegistered && !isPast && (
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '1rem', 
                  background: '#d1fae5', 
                  borderRadius: '8px',
                  color: '#065f46',
                  textAlign: 'center',
                  fontWeight: '600'
                }}>
                  ✓ You're registered!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
