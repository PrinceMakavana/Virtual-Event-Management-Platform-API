const User = require('./usersModel');
const Event = require('./eventModel');
const EventRegistration = require('./eventRegistrationModel');

// Define associations
User.hasMany(Event, {
  foreignKey: 'organizerId',
  as: 'organizedEvents',
});

Event.belongsTo(User, {
  foreignKey: 'organizerId',
  as: 'organizer',
});

User.belongsToMany(Event, {
  through: EventRegistration,
  foreignKey: 'userId',
  otherKey: 'eventId',
  as: 'registeredEvents',
});

Event.belongsToMany(User, {
  through: EventRegistration,
  foreignKey: 'eventId',
  otherKey: 'userId',
  as: 'participants',
});

EventRegistration.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

EventRegistration.belongsTo(Event, {
  foreignKey: 'eventId',
  as: 'event',
});

module.exports = {
  User,
  Event,
  EventRegistration,
};
