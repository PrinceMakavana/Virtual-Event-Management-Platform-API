const eventsService = require('../services/eventsService');

/**
 * Create a new event
 */
const createEvent = async (req, res, next) => {
  try {
    const eventData = req.body;
    const organizerId = req.user.id;

    const event = await eventsService.createEvent(eventData, organizerId);

    res.status(201).json({
      status: 'success',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all events
 */
const getAllEvents = async (req, res, next) => {
  try {
    const filters = req.query;
    const events = await eventsService.getAllEvents(filters);

    res.status(200).json({
      status: 'success',
      results: events.length,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single event by ID
 */
const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await eventsService.getEventById(id);

    res.status(200).json({
      status: 'success',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update event
 */
const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.user.id;

    const event = await eventsService.updateEvent(id, updates, userId);

    res.status(200).json({
      status: 'success',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete event
 */
const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await eventsService.deleteEvent(id, userId);

    res.status(200).json({
      status: 'success',
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register for event
 */
const registerForEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const registration = await eventsService.registerForEvent(id, userId);

    res.status(201).json({
      status: 'success',
      message: 'Successfully registered for event',
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's registrations
 */
const getUserRegistrations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const registrations = await eventsService.getUserRegistrations(userId);

    res.status(200).json({
      status: 'success',
      results: registrations.length,
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get event participants
 */
const getEventParticipants = async (req, res, next) => {
  try {
    const { id } = req.params;
    const participants = await eventsService.getEventParticipants(id);

    res.status(200).json({
      status: 'success',
      results: participants.length,
      data: participants,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel registration
 */
const cancelRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await eventsService.cancelRegistration(id, userId);

    res.status(200).json({
      status: 'success',
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  registerForEvent,
  getUserRegistrations,
  getEventParticipants,
  cancelRegistration,
};
