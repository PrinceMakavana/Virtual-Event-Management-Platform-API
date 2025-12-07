const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EventRegistration = sequelize.define('EventRegistration', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  eventId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'events',
      key: 'id',
    },
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  status: {
    type: DataTypes.ENUM('registered', 'cancelled'),
    allowNull: false,
    defaultValue: 'registered',
    validate: {
      isIn: [['registered', 'cancelled']],
    },
  },
}, {
  tableName: 'event_registrations',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['eventId', 'userId'],
    },
  ],
});

module.exports = EventRegistration;
