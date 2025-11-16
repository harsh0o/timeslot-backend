const express = require('express');
const authRoutes = require('./authRoutes');
const timeslotRoutes = require('./timeslotRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/timeslots', timeslotRoutes);

module.exports = router;