import React, { useState, useEffect, useCallback } from 'react';
import { FiSearch } from 'react-icons/fi';
import { eventService } from '../services/eventService';

const EventFilters = ({ filters, onFilterChange }) => {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState(filters.search || '');

  useEffect(() => {
    loadCategories();
  }, []);

  // Debounce search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onFilterChange({ ...filters, search: searchTerm, page: 1 });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, onFilterChange, filters]);

  const loadCategories = async () => {
    try {
      const data = await eventService.getCategories();
      setCategories(data.categories);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    onFilterChange({ ...filters, [name]: value, page: 1 });
  }, [filters, onFilterChange]);

  return (
    <div className="filters-container">
      <div className="filters-row">
        {/* Search */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <div className="search-bar">
            <input
              type="text"
              className="search-input"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FiSearch className="search-icon" />
          </div>
        </div>

        {/* Category Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <select
            name="category"
            className="form-select"
            value={filters.category || ''}
            onChange={handleInputChange}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Location Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <input
            type="text"
            name="location"
            className="form-input"
            placeholder="Filter by location..."
            value={filters.location || ''}
            onChange={handleInputChange}
          />
        </div>

        {/* Date Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <input
            type="date"
            name="startDate"
            className="form-input"
            value={filters.startDate || ''}
            onChange={handleInputChange}
          />
        </div>

        {/* Sort */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <select
            name="sortBy"
            className="form-select"
            value={filters.sortBy || 'dateTime'}
            onChange={handleInputChange}
          >
            <option value="dateTime">Date</option>
            <option value="name">Name</option>
            <option value="availableSeats">Availability</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default EventFilters;
