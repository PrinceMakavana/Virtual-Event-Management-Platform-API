const { Event, EventRegistration, User } = require('../models');
const AppError = require('../utils/AppError');
const { Op } = require('sequelize');
const emailService = require('./emailService');

/**
 * Create a new event
 */
const createEvent = async (eventData, organizerId) => {
  const { title, description, date, time, location, maxParticipants } = eventData;

  const newEvent = await Event.create({
    title,
    description,
    date,
    time,
    location,
    maxParticipants,
    organizerId,
  });

  return newEvent;
};

/**
 * Get all events with optional filters
 */
const getAllEvents = async (filters = {}) => {
  const { startDate, endDate, organizerId, limit, offset } = filters;

  const whereClause = {};

  if (startDate && endDate) {
    whereClause.date = {
      [Op.between]: [startDate, endDate],
    };
  } else if (startDate) {
    whereClause.date = {
      [Op.gte]: startDate,
    };
  } else if (endDate) {
    whereClause.date = {
      [Op.lte]: endDate,
    };
  }

  if (organizerId) {
    whereClause.organizerId = organizerId;
  }

  const events = await Event.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'organizer',
        attributes: ['id', 'name', 'email'],
      },
    ],
    limit: limit ? parseInt(limit) : undefined,
    offset: offset ? parseInt(offset) : undefined,
    order: [['date', 'ASC'], ['time', 'ASC']],
  });

  return events;
};

/**
 * Get single event by ID
 */
const getEventById = async (eventId) => {
  const event = await Event.findByPk(eventId, {
    include: [
      {
        model: User,
        as: 'organizer',
        attributes: ['id', 'name', 'email'],
      },
    ],
  });

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  // Get participant count
  const participantCount = await EventRegistration.count({
    where: {
      eventId,
      status: 'registered',
    },
  });

  const eventData = event.toJSON();
  eventData.participantCount = participantCount;

  return eventData;
};

/**
 * Update event (only by organizer)
 */
const updateEvent = async (eventId, updates, userId) => {
  const event = await Event.findByPk(eventId);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  // Check if user is the organizer
  if (event.organizerId !== userId) {
    throw new AppError('You are not authorized to update this event', 403);
  }

  // Update allowed fields
  const allowedUpdates = ['title', 'description', 'date', 'time', 'location', 'maxParticipants'];
  Object.keys(updates).forEach((key) => {
    if (allowedUpdates.includes(key)) {
      event[key] = updates[key];
    }
  });

  await event.save();

  return event;
};

/**
 * Delete event (only by organizer)
 */
const deleteEvent = async (eventId, userId) => {
  const event = await Event.findByPk(eventId);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  // Check if user is the organizer
  if (event.organizerId !== userId) {
    throw new AppError('You are not authorized to delete this event', 403);
  }

  // Delete associated registrations first
  await EventRegistration.destroy({
    where: { eventId },
  });

  await event.destroy();

  return { message: 'Event deleted successfully' };
};

/**
 * Register user for an event
 */
const registerForEvent = async (eventId, userId) => {
  // Check if event exists
  const event = await Event.findByPk(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  // Check if user already registered
  const existingRegistration = await EventRegistration.findOne({
    where: {
      eventId,
      userId,
      status: 'registered',
    },
  });

  if (existingRegistration) {
    throw new AppError('You are already registered for this event', 400);
  }

  // Check if event is full
  if (event.maxParticipants) {
    const currentParticipants = await EventRegistration.count({
      where: {
        eventId,
        status: 'registered',
      },
    });

    if (currentParticipants >= event.maxParticipants) {
      throw new AppError('Event is full', 400);
    }
  }

  // Create registration
  const registration = await EventRegistration.create({
    eventId,
    userId,
    status: 'registered',
  });

  // Get user details for email
  const user = await User.findByPk(userId);

  // Send confirmation email (async, non-blocking)
  emailService.sendRegistrationConfirmation(
    user.email,
    user.name,
    {
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location,
    }
  ).catch(err => {
    console.error('Email sending failed:', err.message);
    // Don't throw error - registration should succeed even if email fails
  });

  return registration;
};

/**
 * Get user's registered events
 */
const getUserRegistrations = async (userId) => {
  const registrations = await EventRegistration.findAll({
    where: {
      userId,
      status: 'registered',
    },
    include: [
      {
        model: Event,
        as: 'event',
        include: [
          {
            model: User,
            as: 'organizer',
            attributes: ['id', 'name', 'email'],
          },
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return registrations;
};

/**
 * Get event participants
 */
const getEventParticipants = async (eventId) => {
  const event = await Event.findByPk(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  const participants = await EventRegistration.findAll({
    where: {
      eventId,
      status: 'registered',
    },
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email'],
      },
    ],
    order: [['createdAt', 'ASC']],
  });

  return participants;
};

/**
 * Cancel event registration
 */
const cancelRegistration = async (eventId, userId) => {
  const registration = await EventRegistration.findOne({
    where: {
      eventId,
      userId,
      status: 'registered',
    },
  });

  if (!registration) {
    throw new AppError('Registration not found', 404);
  }

  registration.status = 'cancelled';
  await registration.save();

  return { message: 'Registration cancelled successfully' };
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
