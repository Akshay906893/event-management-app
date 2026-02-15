const { validationResult } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');
const mongoose = require('mongoose');

// @route   GET /api/events
// @desc    Get all events with pagination, search, and filters
// @access  Public
exports.getEvents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      category = '',
      location = '',
      startDate = '',
      endDate = '',
      sortBy = 'dateTime',
      order = 'asc'
    } = req.query;

    // Build query
    const query = {};

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by location (partial match)
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by date range
    if (startDate || endDate) {
      query.dateTime = {};
      if (startDate) {
        query.dateTime.$gte = new Date(startDate);
      }
      if (endDate) {
        query.dateTime.$lte = new Date(endDate);
      }
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'desc' ? -1 : 1;

    // Execute query with pagination
    const [events, totalEvents] = await Promise.all([
      Event.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Event.countDocuments(query)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalEvents / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      events,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalEvents,
        limit: parseInt(limit),
        hasNextPage,
        hasPrevPage
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ 
      message: 'Error fetching events', 
      error: error.message 
    });
  }
};

// @route   GET /api/events/:id
// @desc    Get single event by ID
// @access  Public
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('registeredUsers', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    res.status(500).json({ 
      message: 'Error fetching event', 
      error: error.message 
    });
  }
};

// @route   POST /api/events
// @desc    Create a new event
// @access  Private (could be admin-only)
exports.createEvent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const event = new Event(req.body);
    await event.save();

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ 
      message: 'Error creating event', 
      error: error.message 
    });
  }
};

// @route   PUT /api/events/:id
// @desc    Update an event
// @access  Private (could be admin-only)
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ 
      message: 'Error updating event', 
      error: error.message 
    });
  }
};

// @route   DELETE /api/events/:id
// @desc    Delete an event
// @access  Private (could be admin-only)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ 
      message: 'Error deleting event', 
      error: error.message 
    });
  }
};

// @route   POST /api/events/:id/register
// @desc    Register user for an event
// @access  Private
exports.registerForEvent = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const eventId = req.params.id;
    const userId = req.userId;

    // Find event and user within transaction
    const event = await Event.findById(eventId).session(session);
    const user = await User.findById(userId).session(session);

    if (!event) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Event not found' });
    }

    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if event is full
    if (event.availableSeats <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Event is full, no seats available' });
    }

    // Check if event has passed
    if (event.dateTime < new Date()) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Cannot register for past events' });
    }

    // Check if user is already registered
    if (event.isUserRegistered(userId)) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    // Register user
    event.registeredUsers.push(userId);
    event.availableSeats -= 1;
    user.registeredEvents.push(eventId);

    // Save both documents
    await event.save({ session });
    await user.save({ session });

    // Commit transaction
    await session.commitTransaction();

    res.json({
      message: 'Successfully registered for event',
      event: {
        id: event._id,
        name: event.name,
        availableSeats: event.availableSeats
      }
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Register for event error:', error);
    res.status(500).json({ 
      message: 'Error registering for event', 
      error: error.message 
    });
  } finally {
    session.endSession();
  }
};

// @route   DELETE /api/events/:id/register
// @desc    Cancel event registration
// @access  Private
exports.cancelRegistration = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const eventId = req.params.id;
    const userId = req.userId;

    // Find event and user within transaction
    const event = await Event.findById(eventId).session(session);
    const user = await User.findById(userId).session(session);

    if (!event) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Event not found' });
    }

    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user is registered
    if (!event.isUserRegistered(userId)) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'You are not registered for this event' });
    }

    // Cancel registration
    event.registeredUsers = event.registeredUsers.filter(
      id => id.toString() !== userId.toString()
    );
    event.availableSeats += 1;
    
    user.registeredEvents = user.registeredEvents.filter(
      id => id.toString() !== eventId.toString()
    );

    // Save both documents
    await event.save({ session });
    await user.save({ session });

    // Commit transaction
    await session.commitTransaction();

    res.json({
      message: 'Registration cancelled successfully',
      event: {
        id: event._id,
        name: event.name,
        availableSeats: event.availableSeats
      }
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Cancel registration error:', error);
    res.status(500).json({ 
      message: 'Error cancelling registration', 
      error: error.message 
    });
  } finally {
    session.endSession();
  }
};

// @route   GET /api/events/categories/list
// @desc    Get all available categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = ['Music', 'Technology', 'Sports', 'Business', 'Arts', 'Education', 'Food', 'Health', 'Other'];
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ 
      message: 'Error fetching categories', 
      error: error.message 
    });
  }
};
