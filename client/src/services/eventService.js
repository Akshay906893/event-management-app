import axios from 'axios';

const API_BASE = '/api/events';

export const eventService = {
  // Get all events with filters
  getEvents: async (params = {}) => {
    const response = await axios.get(API_BASE, { params });
    return response.data;
  },

  // Get single event
  getEvent: async (id) => {
    const response = await axios.get(`${API_BASE}/${id}`);
    return response.data;
  },

  // Create event
  createEvent: async (eventData) => {
    const response = await axios.post(API_BASE, eventData);
    return response.data;
  },

  // Update event
  updateEvent: async (id, eventData) => {
    const response = await axios.put(`${API_BASE}/${id}`, eventData);
    return response.data;
  },

  // Delete event
  deleteEvent: async (id) => {
    const response = await axios.delete(`${API_BASE}/${id}`);
    return response.data;
  },

  // Register for event
  registerForEvent: async (id) => {
    const response = await axios.post(`${API_BASE}/${id}/register`);
    return response.data;
  },

  // Cancel registration
  cancelRegistration: async (id) => {
    const response = await axios.delete(`${API_BASE}/${id}/register`);
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await axios.get(`${API_BASE}/categories/list`);
    return response.data;
  }
};

export default eventService;
