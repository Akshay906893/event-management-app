# 🚀 Quick Start Guide

## Prerequisites Check

```bash
node --version  # Should be v14+
npm --version
mongod --version  # Or have MongoDB Atlas account
```

## 5-Minute Setup

### 1. Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Setup Environment

```bash
# In server directory
cd server
cp .env.example .env

# Edit .env file with your settings
# For local MongoDB: mongodb://localhost:27017/event-management
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/event-management
```

### 3. Seed Database (Optional but Recommended)

```bash
# In server directory
npm run seed
# This creates 100 sample events for testing
```

### 4. Start Application

```bash
# Terminal 1 - Start Backend
cd server
npm run dev
# Server runs on http://localhost:5000

# Terminal 2 - Start Frontend
cd client
npm start
# App opens at http://localhost:3000
```

## First Steps

1. **Create an account** at `http://localhost:3000/register`
2. **Browse events** on the homepage
3. **Register for an event** by clicking on it
4. **View your dashboard** to see registered events

## Test Credentials

After seeding, you can create any account. For testing:

```
Email: test@example.com
Password: password123
```

(You'll need to register this manually via the UI)

## Common Issues

### Port Already in Use

```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

### MongoDB Connection Error

1. Check MongoDB is running: `mongod` or `sudo systemctl start mongod`
2. Verify connection string in `.env`
3. For Atlas: Check IP whitelist and credentials

### CORS Errors

- Ensure `CLIENT_URL` in server `.env` matches your frontend URL
- Default is `http://localhost:3000`

## API Testing with Postman/cURL

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Events

```bash
curl http://localhost:5000/api/events?page=1&limit=12
```

## Next Steps

- Read the main [README.md](README.md) for detailed documentation
- Check out the API endpoints section
- Explore the codebase structure
- Start customizing for your needs!

## Need Help?

- Check the main README for detailed setup
- Open an issue on GitHub
- Review the code comments for implementation details

Happy coding! 🎉
