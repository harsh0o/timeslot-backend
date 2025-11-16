const sequelize = require('../config/database');
const User = require('./User');
const Timeslot = require('./Timeslot');

User.hasMany(Timeslot, {
  foreignKey: 'userId',
  as: 'timeslots',
  onDelete: 'CASCADE'
});

Timeslot.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

module.exports = {
  sequelize,
  User,
  Timeslot
};