const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes are protected
router.use(authMiddleware);

// Dashboard routes
router.get('/dashboard', userController.getDashboard);
router.get('/registered-events', userController.getRegisteredEvents);

// Profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

module.exports = router;
