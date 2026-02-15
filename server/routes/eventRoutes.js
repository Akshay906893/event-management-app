const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const eventController = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');

// Validation rules for event creation/update
const eventValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Event name is required')
    .isLength({ max: 100 }).withMessage('Event name cannot exceed 100 characters'),
  body('organizer')
    .trim()
    .notEmpty().withMessage('Organizer is required')
    .isLength({ max: 100 }).withMessage('Organizer name cannot exceed 100 characters'),
  body('location')
    .trim()
    .notEmpty().withMessage('Location is required')
    .isLength({ max: 200 }).withMessage('Location cannot exceed 200 characters'),
  body('dateTime')
    .notEmpty().withMessage('Date and time is required')
    .isISO8601().withMessage('Please provide a valid date'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  body('capacity')
    .notEmpty().withMessage('Capacity is required')
    .isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['Music', 'Technology', 'Sports', 'Business', 'Arts', 'Education', 'Food', 'Health', 'Other'])
    .withMessage('Invalid category')
];

// Public routes
router.get('/', eventController.getEvents);
router.get('/categories/list', eventController.getCategories);
router.get('/:id', eventController.getEventById);
router.post('/:id/register', authMiddleware, eventController.registerForEvent);
router.delete('/:id/register', authMiddleware, eventController.cancelRegistration);

// Protected routes
router.post('/', authMiddleware, eventValidation, eventController.createEvent);
router.put('/:id', authMiddleware, eventValidation, eventController.updateEvent);
router.delete('/:id', authMiddleware, eventController.deleteEvent);

module.exports = router;
