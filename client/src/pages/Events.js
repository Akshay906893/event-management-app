import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import EventCard from '../components/EventCard';
import EventFilters from '../components/EventFilters';
import Loading from '../components/Loading';
import { eventService } from '../services/eventService';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Events = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const initialized = useRef(false);

  // Initialize filters from URL params
  const [filters, setFilters] = useState({
    page: parseInt(searchParams.get('page')) || 1,
    limit: 12,
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    location: searchParams.get('location') || '',
    startDate: searchParams.get('startDate') || '',
    sortBy: searchParams.get('sortBy') || 'dateTime',
    order: searchParams.get('order') || 'asc'
  });

  // Effect to load events when filters change
  useEffect(() => {
    loadEvents();
  }, [filters]);

  // Effect to update URL params when filters change (but not on initial load)
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      return;
    }
    
    const params = {};
    Object.keys(filters).forEach(key => {
      if (filters[key] && key !== 'limit') {
        params[key] = filters[key];
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await eventService.getEvents(filters);
      setEvents(data.events);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading && events.length === 0) {
    return <Loading message="Loading events..." />;
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '3rem' }}>
      <div className="container" style={{ paddingTop: '2rem' }}>
        <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem' }}>
          Discover Events
        </h1>

        <EventFilters filters={filters} onFilterChange={handleFilterChange} />

        {loading ? (
          <Loading message="Searching..." />
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h2>No events found</h2>
            <p>Try adjusting your filters or search query</p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '1rem', color: '#6b7280' }}>
              Found {pagination?.totalEvents} events
            </div>

            <div className="events-grid">
              {events.map(event => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrevPage}
                >
                  <FiChevronLeft /> Previous
                </button>

                <span className="pagination-info">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                >
                  Next <FiChevronRight />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Events;
