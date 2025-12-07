const bcrypt = require('bcrypt');
const User = require('../models/usersModel');
const AppError = require('../utils/AppError');

const registerUser = async (userData) => {
  const { name, email, password, role = 'attendee' } = userData;

  // Validate role
  if (role && !['organizer', 'attendee'].includes(role)) {
    throw new AppError('Invalid role. Must be either "organizer" or "attendee"', 400);
  }

  // Check if user already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already in use', 400);
  }

  // Hash password
  const saltRounds = parseInt(process.env.SALT_ROUNDS) || 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  // Create user
  const newUser = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });

  // Remove password from response
  const userResponse = newUser.toJSON();
  delete userResponse.password;

  return userResponse;
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new AppError('User not found', 404); // Changed to 404 to match old controller logic slightly, but usually 401
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid Password', 401);
  }

  return user;
};

const getUserById = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getUserById,
};
