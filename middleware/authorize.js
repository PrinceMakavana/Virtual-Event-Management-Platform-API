const AppError = require('../utils/AppError');

/**
 * Middleware to check if user has organizer role
 */
const authorizeOrganizer = (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  if (req.user.role !== 'organizer') {
    return next(new AppError('Access denied. Only organizers can perform this action', 403));
  }

  next();
};

/**
 * Middleware to check if user is authenticated (any role)
 */
const authorizeAuthenticated = (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }
  next();
};

module.exports = {
  authorizeOrganizer,
  authorizeAuthenticated,
};
