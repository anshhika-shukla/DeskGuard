const express = require('express');
const router = express.Router();
const seatController = require('../controllers/seatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, seatController.getSeats);
router.get('/my', protect, seatController.myBooking);
router.get('/stats', protect, seatController.stats);
router.post('/book/:id', protect, seatController.bookSeat);
router.post('/release/:id', protect, seatController.releaseSeat);

module.exports = router;
