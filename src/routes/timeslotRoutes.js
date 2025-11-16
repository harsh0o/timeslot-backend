const express = require('express');
const { body, param } = require('express-validator');
const timeslotController = require('../controllers/timeslotController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/',
  [
    body('startTime').isISO8601().withMessage('Valid ISO 8601 date required for startTime'),
    body('endTime').isISO8601().withMessage('Valid ISO 8601 date required for endTime'),
    body('title').optional().isString(),
    body('description').optional().isString()
  ],
  timeslotController.createSlot
);

router.get('/', timeslotController.readAllSlots);

router.put('/:id',
  [
    param('id').isInt().withMessage('Valid timeslot ID required'),
    body('startTime').optional().isISO8601().withMessage('Valid ISO 8601 date required'),
    body('endTime').optional().isISO8601().withMessage('Valid ISO 8601 date required'),
    body('title').optional().isString(),
    body('description').optional().isString()
  ],
  timeslotController.updateSlot
);

router.delete('/:id',
  [param('id').isInt().withMessage('Valid timeslot ID required')],
  timeslotController.deleteSlot
);

router.post('/copy',
  [
    body('sourceSlotIds').isArray({ min: 1 }).withMessage('Array of slot IDs required'),
    body('sourceSlotIds.*').isInt().withMessage('Each slot ID must be an integer'),
    body('offsetDays').isInt().withMessage('offsetDays must be an integer')
  ],
  timeslotController.copySlots
);

module.exports = router;