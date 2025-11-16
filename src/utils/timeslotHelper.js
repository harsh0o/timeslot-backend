const { Timeslot } = require('../models');
const { Op } = require('sequelize');

const MINIMUM_GAP_MINUTES = 15;

exports.validateTimeSlot = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { valid: false, message: 'Invalid date format' };
  }

  if (start >= end) {
    return { valid: false, message: 'End time must be after start time' };
  }

  return { valid: true };
};

exports.checkSlotCollision = async (userId, startTime, endTime, excludeSlotId = null) => {
  const start = new Date(startTime);
  const end = new Date(endTime);

  const bufferMs = MINIMUM_GAP_MINUTES * 60 * 1000;
  const bufferedStart = new Date(start.getTime() - bufferMs);
  const bufferedEnd = new Date(end.getTime() + bufferMs);

  const where = {
    userId,
    [Op.or]: [
      {
        startTime: { [Op.lte]: bufferedStart },
        endTime: { [Op.gt]: bufferedStart }
      },
      {
        startTime: { [Op.lt]: bufferedEnd },
        endTime: { [Op.gte]: bufferedEnd }
      },
      {
        startTime: { [Op.gte]: bufferedStart },
        endTime: { [Op.lte]: bufferedEnd }
      }
    ]
  };

  if (excludeSlotId) {
    where.id = { [Op.ne]: excludeSlotId };
  }

  const conflictingSlot = await Timeslot.findOne({ where });
  return conflictingSlot !== null;
};