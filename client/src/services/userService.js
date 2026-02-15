import axios from 'axios';

const API_BASE = '/api/users';

export const userService = {
  // Get dashboard data
  getDashboard: async () => {
    const response = await axios.get(`${API_BASE}/dashboard`);
    return response.data;
  },

  // Get registered events
  getRegisteredEvents: async (status = 'all') => {
    const response = await axios.get(`${API_BASE}/registered-events`, {
      params: { status }
    });
    return response.data;
  },

  // Get profile
  getProfile: async () => {
    const response = await axios.get(`${API_BASE}/profile`);
    return response.data;
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await axios.put(`${API_BASE}/profile`, profileData);
    return response.data;
  }
};

export default userService;
