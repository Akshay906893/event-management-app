# 🎉 Event Management Application

A full-stack MERN (MongoDB, Express, React, Node.js) application for browsing, managing, and registering for events.

## ✨ Features

### Authentication
- ✅ User registration with validation
- ✅ Secure login with JWT tokens
- ✅ Protected routes for authenticated users
- ✅ Password hashing with bcrypt

### Event Management
- ✅ Browse events with pagination (12 per page)
- ✅ Advanced search functionality
- ✅ Filter by category, location, and date
- ✅ Sort events by date, name, or availability
- ✅ View detailed event information
- ✅ Real-time seat availability tracking
- ✅ Register for events
- ✅ Cancel event registrations

### User Dashboard
- ✅ View all registered events
- ✅ Separate upcoming and past events
- ✅ Event statistics (total, upcoming, past)
- ✅ Quick cancel registration

### Technical Features
- ✅ MongoDB transactions for atomic operations
- ✅ Database indexing for performance
- ✅ Text search on multiple fields
- ✅ URL state management (filters persist on refresh)
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Loading states and error handling
- ✅ Toast notifications for user feedback

## 🚀 Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- express-validator for input validation
- Helmet for security
- Rate limiting

### Frontend
- React 18
- React Router v6
- Axios for API calls
- React Toastify for notifications
- React Icons
- Context API for state management

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## 🛠️ Installation & Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd event-management-app
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create `.env` file in the server directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/event-management
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

For MongoDB Atlas, use this format:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event-management
```

### 3. Frontend Setup

```bash
cd ../client
npm install
```

The frontend is configured to proxy API requests to `http://localhost:5000` (see `package.json`).

### 4. Seed the Database (Optional but Recommended)

```bash
cd server
npm run seed
```

This will populate your database with 100 sample events for testing.

## 🎯 Running the Application

### Start Backend Server

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`

### Start Frontend

Open a new terminal:

```bash
cd client
npm start
```

The application will open at `http://localhost:3000`

## 📱 Usage

### For Users

1. **Browse Events**
   - Visit homepage to see all available events
   - Use search bar to find specific events
   - Filter by category, location, or date
   - Click on any event to see details

2. **Register Account**
   - Click "Login" → "Sign up"
   - Fill in name, email, and password
   - You'll be automatically logged in

3. **Register for Events**
   - Click on an event to view details
   - Click "Register Now" if seats are available
   - View confirmation in your dashboard

4. **Manage Registrations**
   - Go to Dashboard to see all your events
   - Cancel registrations if needed
   - View upcoming and past events

### For Developers

#### API Endpoints

**Authentication**
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user (protected)

**Events**
- GET `/api/events` - Get all events (with pagination & filters)
- GET `/api/events/:id` - Get single event
- POST `/api/events` - Create event (protected)
- PUT `/api/events/:id` - Update event (protected)
- DELETE `/api/events/:id` - Delete event (protected)
- POST `/api/events/:id/register` - Register for event (protected)
- DELETE `/api/events/:id/register` - Cancel registration (protected)

**User**
- GET `/api/users/dashboard` - Get dashboard data (protected)
- GET `/api/users/registered-events` - Get registered events (protected)
- GET `/api/users/profile` - Get profile (protected)
- PUT `/api/users/profile` - Update profile (protected)

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  registeredEvents: [ObjectId],
  timestamps: true
}
```

### Event Model
```javascript
{
  name: String,
  organizer: String,
  location: String (indexed),
  dateTime: Date (indexed),
  description: String,
  capacity: Number,
  availableSeats: Number,
  category: String (indexed),
  tags: [String],
  registeredUsers: [ObjectId],
  timestamps: true
}
```

**Indexes:**
- Text index on: name, description, organizer, location
- Compound indexes: (dateTime, category), (location, dateTime)

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Rate limiting (100 requests per 15 minutes)
- Helmet.js security headers
- Input validation and sanitization
- CORS configuration

## 🎨 Key Features Explained

### Pagination
Events are loaded 12 at a time with infinite scroll capability. The API returns:
- Current page events
- Total count
- Has next/previous page flags

### Search & Filters
- **Search**: Text search across event name, description, organizer, location
- **Category**: Filter by event category
- **Location**: Partial match on location
- **Date**: Filter events from a start date
- **Sort**: By date, name, or availability

### State Management
- URL query parameters preserve filters
- Browser back/forward button works correctly
- Filters persist on page refresh
- React Context for authentication state

### Atomic Operations
Registration and cancellation use MongoDB transactions to ensure:
- Seat count is accurately updated
- User registration list is consistent
- No race conditions on simultaneous bookings

## 📦 Project Structure

```
event-management-app/
├── server/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Event.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   └── userRoutes.js
│   ├── seeders/
│   │   └── eventSeeder.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── client/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── PrivateRoute.js
    │   │   ├── EventCard.js
    │   │   ├── EventFilters.js
    │   │   └── Loading.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Events.js
    │   │   ├── EventDetails.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   └── Dashboard.js
    │   ├── services/
    │   │   ├── eventService.js
    │   │   └── userService.js
    │   ├── utils/
    │   │   └── dateUtils.js
    │   ├── App.css
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## 🚀 Deployment

### Backend Deployment (Render, Railway, Heroku)

1. Set environment variables in deployment platform
2. Ensure `NODE_ENV=production`
3. Connect to MongoDB Atlas (not local MongoDB)
4. Update `CLIENT_URL` to your frontend URL

### Frontend Deployment (Vercel, Netlify)

1. Build the React app: `npm run build`
2. Deploy the `build` folder
3. Set environment variable for API URL if needed
4. Configure redirects for React Router

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Author

Your Name

## 🐛 Known Issues & Future Enhancements

### Future Features
- [ ] Event creation/management for organizers
- [ ] Email notifications for registrations
- [ ] Calendar integration (Google Calendar, iCal)
- [ ] Social sharing
- [ ] Event reviews and ratings
- [ ] Image upload for events
- [ ] Real-time updates with WebSockets
- [ ] Event recommendations based on user interests
- [ ] Waiting list for sold-out events

### Performance Optimizations
- [ ] Implement Redis caching
- [ ] Add CDN for static assets
- [ ] Lazy loading for images
- [ ] Implement service workers for offline support

## 📞 Support

For issues and questions, please open an issue in the GitHub repository.

---

Made with ❤️ using MERN Stack
