const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Timeslot = sequelize.define('Timeslot', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  startTime: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: 'Stored in UTC'
  },
  endTime: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: 'Stored in UTC'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'timeslots',
  timestamps: true,
  indexes: [
    {
      fields: ['userId', 'startTime', 'endTime']
    }
  ]
});

module.exports = Timeslot;