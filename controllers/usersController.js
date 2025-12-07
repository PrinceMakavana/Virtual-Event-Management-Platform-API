const usersService = require('../services/usersService');

const registerUser = async (user) => {
  // Validation is handled by middleware/validator.js and service
  return await usersService.registerUser(user);
};

const loginUser = async (email, password) => {
  // Validation is handled by middleware/validator.js
  return await usersService.loginUser(email, password);
};

const getUserById = async (id) => {
  return await usersService.getUserById(id);
};

module.exports = { registerUser, loginUser, getUserById };
