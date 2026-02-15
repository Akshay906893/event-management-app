const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Event name is required'],
    trim: true,
    maxlength: [100, 'Event name cannot exceed 100 characters']
  },
  organizer: {
    type: String,
    required: [true, 'Organizer name is required'],
    trim: true,
    maxlength: [100, 'Organizer name cannot exceed 100 characters']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters']
  },
  dateTime: {
    type: Date,
    required: [true, 'Event date and time is required'],
    index: true // Index for efficient date filtering and sorting
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  availableSeats: {
    type: Number,
    required: true,
    min: [0, 'Available seats cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['Music', 'Technology', 'Sports', 'Business', 'Arts', 'Education', 'Food', 'Health', 'Other'],
      message: '{VALUE} is not a valid category'
    },
    index: true // Index for efficient category filtering
  },
  tags: [{
    type: String,
    trim: true
  }],
  registeredUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  image: {
    type: String,
    default: 'https://via.placeholder.com/400x250?text=Event+Image'
  }
}, {
  timestamps: true
});

// Compound indexes for common query patterns
eventSchema.index({ dateTime: 1, category: 1 });
eventSchema.index({ location: 1, dateTime: 1 });

// Text index for search functionality
eventSchema.index({ 
  name: 'text', 
  description: 'text', 
  organizer: 'text',
  location: 'text'
});

// Virtual for checking if event is full
eventSchema.virtual('isFull').get(function() {
  return this.availableSeats === 0;
});

// Virtual for checking if event has passed
eventSchema.virtual('isPast').get(function() {
  return this.dateTime < new Date();
});

// Method to check if user is registered
eventSchema.methods.isUserRegistered = function(userId) {
  return this.registeredUsers.some(user => user.toString() === userId.toString());
};

// Pre-save hook to initialize availableSeats
eventSchema.pre('save', function(next) {
  if (this.isNew && !this.availableSeats) {
    this.availableSeats = this.capacity;
  }
  next();
});

// Ensure virtuals are included in JSON
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
