const express = require('express');
const router = express.Router();
const { requireAdmin } = require('./auth');
const { createBooking, getBookings, deleteBooking } = require('./bookingController');

router.post('/', createBooking);
router.get('/', requireAdmin, getBookings);
router.delete('/:id', requireAdmin, deleteBooking);

module.exports = router;
