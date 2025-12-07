const AppError = require('../utils/AppError');

const validateUser = (req, res, next) => {
  const { name, email, password, role } = req.body;
  
  // For registration
  if ((req.path === '/signup' || req.path === '/register') && (!name || !email || !password)) {
    return next(new AppError('Name, Email and Password are required', 400));
  }
  
  // Validate role if provided
  if (role && !['organizer', 'attendee'].includes(role)) {
    return next(new AppError('Role must be either "organizer" or "attendee"', 400));
  }
  
  // For login
  if (req.path === '/login' && (!email || !password)) {
    return next(new AppError('Email and Password are required', 400));
  }
  
  next();
};

const validateEvent = (req, res, next) => {
  const { title, description, date, time, location, maxParticipants } = req.body;

  // For POST (create) - required fields
  if (req.method === 'POST') {
    if (!title || !description || !date || !time) {
      return next(new AppError('Title, Description, Date, and Time are required', 400));
    }

    // Validate date format
    if (isNaN(Date.parse(date))) {
      return next(new AppError('Invalid date format', 400));
    }

    // Validate maxParticipants if provided
    if (maxParticipants !== undefined && (isNaN(maxParticipants) || parseInt(maxParticipants) < 1)) {
      return next(new AppError('Max participants must be a positive number', 400));
    }
  }

  // For PUT/PATCH (update) - validate only provided fields
  if (req.method === 'PUT' || req.method === 'PATCH') {
    if (date && isNaN(Date.parse(date))) {
      return next(new AppError('Invalid date format', 400));
    }

    if (maxParticipants !== undefined && (isNaN(maxParticipants) || parseInt(maxParticipants) < 1)) {
      return next(new AppError('Max participants must be a positive number', 400));
    }
  }

  next();
};

module.exports = {
  validateUser,
  validateEvent,
};
