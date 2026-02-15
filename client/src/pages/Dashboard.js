import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiClock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { userService } from '../services/userService';
import { eventService } from '../services/eventService';
import Loading from '../components/Loading';
import { formatDate, formatTime, daysUntilEvent } from '../utils/dateUtils';

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await userService.getDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async (eventId) => {
    if (!window.confirm('Are you sure you want to cancel this registration?')) {
      return;
    }

    try {
      setCancellingId(eventId);
      await eventService.cancelRegistration(eventId);
      toast.success('Registration cancelled');
      loadDashboard(); // Reload dashboard
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cancel registration';
      toast.error(message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <Loading message="Loading dashboard..." />;
  }

  if (!dashboardData) {
    return (
      <div style={{ minHeight: '100vh', paddingBottom: '3rem' }}>
        <div className="container" style={{ paddingTop: '2rem' }}>
          <div className="empty-state">
            <div className="empty-state-icon">⚠️</div>
            <h2>Error Loading Dashboard</h2>
            <p>Unable to load dashboard data. Please try refreshing the page.</p>
          </div>
        </div>
      </div>
    );
  }

  const { user, stats, upcomingEvents, pastEvents } = dashboardData;

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '3rem' }}>
      <div className="container" style={{ paddingTop: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem', fontSize: '2.5rem' }}>
          Welcome back, {user.name}! 👋
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
          Here's what's happening with your events
        </p>

        {/* Stats Cards */}
        <div className="dashboard-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.totalRegistrations}</div>
            <div className="stat-label">Total Events</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.upcomingCount}</div>
            <div className="stat-label">Upcoming Events</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.pastCount}</div>
            <div className="stat-label">Past Events</div>
          </div>
        </div>

        {/* Upcoming Events */}
        <div style={{ marginTop: '3rem' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>
            Upcoming Events
          </h2>

          {upcomingEvents.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
              <h3 style={{ marginBottom: '0.5rem' }}>No upcoming events</h3>
              <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                Discover and register for exciting events
              </p>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/')}
              >
                Browse Events
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              {upcomingEvents.map(event => {
                const daysUntil = daysUntilEvent(event.dateTime);
                return (
                  <div key={event._id} className="card" style={{ display: 'flex', gap: '1.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                          <span className="event-card-category">{event.category}</span>
                          <h3 
                            style={{ marginTop: '0.5rem', marginBottom: '0.75rem', cursor: 'pointer' }}
                            onClick={() => navigate(`/events/${event._id}`)}
                          >
                            {event.name}
                          </h3>
                        </div>
                        <button
                          className="btn btn-danger"
                          style={{ padding: '0.5rem 1rem' }}
                          onClick={() => handleCancelRegistration(event._id)}
                          disabled={cancellingId === event._id}
                        >
                          {cancellingId === event._id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      </div>

                      <div style={{ display: 'grid', gap: '0.5rem', color: '#6b7280' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <FiCalendar />
                          <span>{formatDate(event.dateTime)} at {formatTime(event.dateTime)}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <FiMapPin />
                          <span>{event.location}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <FiClock />
                          <span className={daysUntil <= 3 ? 'seats-low' : 'seats-available'}>
                            {daysUntil === 0 ? 'Today!' : daysUntil === 1 ? 'Tomorrow!' : `${daysUntil} days away`}
                          </span>
                        </div>
                      </div>

                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          {event.availableSeats} / {event.capacity} seats available
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Past Events */}
        {pastEvents.length > 0 && (
          <div style={{ marginTop: '3rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>
              Past Events
            </h2>

            <div style={{ display: 'grid', gap: '1rem' }}>
              {pastEvents.map(event => (
                <div 
                  key={event._id} 
                  className="card" 
                  style={{ opacity: 0.8, cursor: 'pointer' }}
                  onClick={() => navigate(`/events/${event._id}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="badge badge-danger" style={{ marginBottom: '0.5rem' }}>
                        Completed
                      </span>
                      <h4 style={{ marginBottom: '0.5rem' }}>{event.name}</h4>
                      <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                        {formatDate(event.dateTime)} • {event.location}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
