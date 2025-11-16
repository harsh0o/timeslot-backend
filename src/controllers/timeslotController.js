const { validationResult } = require('express-validator');
const { Timeslot } = require('../models');
const { validateTimeSlot, checkSlotCollision } = require('../utils/timeslotHelper');
const { Op } = require('sequelize');

exports.createSlot = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { startTime, endTime, title, description } = req.body;
    const userId = req.user.id;

    const validation = validateTimeSlot(startTime, endTime);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }

    const hasCollision = await checkSlotCollision(userId, startTime, endTime);
    if (hasCollision) {
      return res.status(409).json({ 
        message: 'Time slot collision detected. Slots must have at least 15 minutes gap.' 
      });
    }

    const timeslot = await Timeslot.create({
      userId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      title,
      description
    });

    res.status(201).json({
      message: 'Timeslot created successfully',
      timeslot
    });
  } catch (error) {
    next(error);
  }
};

exports.readAllSlots = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const where = { userId };

    if (startDate && endDate) {
      where.startTime = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const timeslots = await Timeslot.findAll({
      where,
      order: [['startTime', 'ASC']]
    });

    res.json({
      count: timeslots.length,
      timeslots
    });
  } catch (error) {
    next(error);
  }
};

exports.updateSlot = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { startTime, endTime, title, description } = req.body;
    const userId = req.user.id;

    const timeslot = await Timeslot.findOne({ where: { id, userId } });
    if (!timeslot) {
      return res.status(404).json({ message: 'Timeslot not found' });
    }

    const newStartTime = startTime ? new Date(startTime) : timeslot.startTime;
    const newEndTime = endTime ? new Date(endTime) : timeslot.endTime;

    const validation = validateTimeSlot(newStartTime, newEndTime);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }

    const hasCollision = await checkSlotCollision(userId, newStartTime, newEndTime, id);
    if (hasCollision) {
      return res.status(409).json({ 
        message: 'Time slot collision detected. Slots must have at least 15 minutes gap.' 
      });
    }

    await timeslot.update({
      startTime: newStartTime,
      endTime: newEndTime,
      title: title !== undefined ? title : timeslot.title,
      description: description !== undefined ? description : timeslot.description
    });

    res.json({
      message: 'Timeslot updated successfully',
      timeslot
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteSlot = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const userId = req.user.id;

    const timeslot = await Timeslot.findOne({ where: { id, userId } });
    if (!timeslot) {
      return res.status(404).json({ message: 'Timeslot not found' });
    }

    await timeslot.destroy();

    res.json({ message: 'Timeslot deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.copySlots = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { sourceSlotIds, offsetDays } = req.body;
    const userId = req.user.id;

    // Fetch source slots
    const sourceSlots = await Timeslot.findAll({
      where: {
        id: { [Op.in]: sourceSlotIds },
        userId
      }
    });

    if (sourceSlots.length === 0) {
      return res.status(404).json({ message: 'No source slots found' });
    }

    const newSlots = [];
    const offsetMs = offsetDays * 24 * 60 * 60 * 1000;

    for (const slot of sourceSlots) {
      const newStartTime = new Date(slot.startTime.getTime() + offsetMs);
      const newEndTime = new Date(slot.endTime.getTime() + offsetMs);

      const hasCollision = await checkSlotCollision(userId, newStartTime, newEndTime);
      if (hasCollision) {
        return res.status(409).json({
          message: `Collision detected for slot "${slot.title || 'Untitled'}". Copy operation aborted.`
        });
      }

      newSlots.push({
        userId,
        startTime: newStartTime,
        endTime: newEndTime,
        title: slot.title,
        description: slot.description
      });
    }

    const createdSlots = await Timeslot.bulkCreate(newSlots);

    res.status(201).json({
      message: `${createdSlots.length} timeslot(s) copied successfully`,
      timeslots: createdSlots
    });
  } catch (error) {
    next(error);
  }
};
