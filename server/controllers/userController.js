const User = require('../models/User');
const Event = require('../models/Event');

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.userId;

    // Get user with populated events
    const user = await User.findById(userId)
      .populate({
        path: 'registeredEvents',
        select: 'name dateTime location organizer category availableSeats capacity'
      });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const now = new Date();

    // Separate upcoming and past events
    const upcomingEvents = user.registeredEvents.filter(
      event => new Date(event.dateTime) >= now
    ).sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

    const pastEvents = user.registeredEvents.filter(
      event => new Date(event.dateTime) < now
    ).sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      },
      stats: {
        totalRegistrations: user.registeredEvents.length,
        upcomingCount: upcomingEvents.length,
        pastCount: pastEvents.length
      },
      upcomingEvents,
      pastEvents
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ 
      message: 'Error fetching dashboard data', 
      error: error.message 
    });
  }
};

// @route   GET /api/users/registered-events
// @desc    Get all registered events for user
// @access  Private
exports.getRegisteredEvents = async (req, res) => {
  try {
    const userId = req.userId;
    const { status = 'all' } = req.query; // all, upcoming, past

    const user = await User.findById(userId)
      .populate({
        path: 'registeredEvents',
        select: 'name dateTime location organizer category availableSeats capacity description'
      });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let events = user.registeredEvents;
    const now = new Date();

    // Filter by status
    if (status === 'upcoming') {
      events = events.filter(event => new Date(event.dateTime) >= now);
      events.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    } else if (status === 'past') {
      events = events.filter(event => new Date(event.dateTime) < now);
      events.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
    }

    res.json({ events });
  } catch (error) {
    console.error('Get registered events error:', error);
    res.status(500).json({ 
      message: 'Error fetching registered events', 
      error: error.message 
    });
  }
};

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      message: 'Error fetching profile', 
      error: error.message 
    });
  }
};

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { name, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    res.status(500).json({ 
      message: 'Error updating profile', 
      error: error.message 
    });
  }
};
