const mongoose = require('mongoose');
require('dotenv').config();
const Event = require('../models/Event');

const categories = ['Music', 'Technology', 'Sports', 'Business', 'Arts', 'Education', 'Food', 'Health'];
const locations = [
  'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 
  'Phoenix, AZ', 'San Francisco, CA', 'Seattle, WA', 'Boston, MA',
  'Miami, FL', 'Denver, CO', 'Austin, TX', 'Portland, OR'
];

const eventNames = {
  Music: ['Summer Music Festival', 'Jazz Night', 'Rock Concert', 'Classical Symphony', 'Electronic Dance Party'],
  Technology: ['Tech Conference 2024', 'Hackathon', 'AI Summit', 'Web Dev Workshop', 'Startup Pitch Night'],
  Sports: ['Marathon Event', 'Basketball Tournament', 'Soccer Championship', 'Tennis Open', 'Fitness Bootcamp'],
  Business: ['Entrepreneurship Summit', 'Networking Mixer', 'Business Strategy Workshop', 'Leadership Conference', 'Investment Forum'],
  Arts: ['Art Gallery Opening', 'Theater Performance', 'Film Festival', 'Photography Exhibition', 'Dance Recital'],
  Education: ['Science Fair', 'Career Workshop', 'Academic Symposium', 'Student Conference', 'Learning Festival'],
  Food: ['Food & Wine Festival', 'Cooking Masterclass', 'Street Food Fair', 'Culinary Competition', 'Brunch Event'],
  Health: ['Wellness Retreat', 'Yoga Workshop', 'Health Fair', 'Mental Health Seminar', 'Nutrition Workshop']
};

const descriptions = [
  'Join us for an unforgettable experience filled with excitement and great vibes.',
  'Don\'t miss this amazing opportunity to connect with like-minded individuals.',
  'Experience the best of what this event has to offer with exclusive access.',
  'A perfect blend of entertainment, learning, and networking opportunities.',
  'Immerse yourself in a unique atmosphere designed to inspire and engage.',
  'Discover new perspectives and make lasting memories at this special gathering.',
  'Bring your friends and family for a day of fun and celebration.',
  'This event promises to deliver exceptional content and unforgettable moments.'
];

const organizers = [
  'EventPro Inc', 'Creative Events Co', 'Elite Gatherings', 'Premier Productions',
  'Citywide Events', 'The Event Collective', 'Urban Experience', 'Community Connect'
];

// Generate random date between now and 6 months from now
const getRandomDate = () => {
  const now = new Date();
  const sixMonthsLater = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
  const randomTime = now.getTime() + Math.random() * (sixMonthsLater.getTime() - now.getTime());
  return new Date(randomTime);
};

// Generate random capacity between 20 and 500
const getRandomCapacity = () => {
  return Math.floor(Math.random() * (500 - 20 + 1)) + 20;
};

// Generate sample events
const generateEvents = (count = 50) => {
  const events = [];

  for (let i = 0; i < count; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const eventNamesForCategory = eventNames[category];
    const name = eventNamesForCategory[Math.floor(Math.random() * eventNamesForCategory.length)];
    const capacity = getRandomCapacity();
    const registeredCount = Math.floor(Math.random() * (capacity / 2)); // Random registrations up to 50% capacity

    events.push({
      name: `${name} ${i + 1}`,
      organizer: organizers[Math.floor(Math.random() * organizers.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      dateTime: getRandomDate(),
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      capacity: capacity,
      availableSeats: capacity - registeredCount,
      category: category,
      tags: [category.toLowerCase(), 'featured', 'popular'].slice(0, Math.floor(Math.random() * 2) + 1),
      registeredUsers: [] // Empty for now
    });
  }

  return events;
};

// Seed the database
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing events
    await Event.deleteMany({});
    console.log('🗑️  Cleared existing events');

    // Generate and insert events
    const events = generateEvents(100); // Generate 100 sample events
    await Event.insertMany(events);
    console.log(`✅ Successfully seeded ${events.length} events`);

    // Display some stats
    const stats = await Event.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    console.log('\n📊 Events by category:');
    stats.forEach(stat => {
      console.log(`   ${stat._id}: ${stat.count}`);
    });

    console.log('\n✨ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeder
seedDatabase();
