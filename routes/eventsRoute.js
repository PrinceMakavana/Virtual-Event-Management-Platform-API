const express = require('express');
const router = express.Router();
const eventsController = require('../controllers/eventsController');
const authenticate = require('../middleware/auth');
const { authorizeOrganizer } = require('../middleware/authorize');
const { validateEvent } = require('../middleware/validator');

// Get all events (public for authenticated users)
router.get('/', authenticate, eventsController.getAllEvents);

// Get user's registrations
router.get('/my-registrations', authenticate, eventsController.getUserRegistrations);

// Get single event by ID
router.get('/:id', authenticate, eventsController.getEventById);

// Get event participants (organizer or registered users can view)
router.get('/:id/participants', authenticate, eventsController.getEventParticipants);

// Create event (organizers only)
router.post('/', authenticate, authorizeOrganizer, validateEvent, eventsController.createEvent);

// Register for event (authenticated users)
router.post('/:id/register', authenticate, eventsController.registerForEvent);

// Update event (organizers only, ownership checked in service)
router.put('/:id', authenticate, authorizeOrganizer, validateEvent, eventsController.updateEvent);

// Delete event (organizers only, ownership checked in service)
router.delete('/:id', authenticate, authorizeOrganizer, eventsController.deleteEvent);

// Cancel registration
router.delete('/:id/register', authenticate, eventsController.cancelRegistration);

module.exports = router;
