const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/seats', protect, admin, adminController.getAllSeats);
router.get('/users', protect, admin, adminController.getAllUsers);
router.post('/release/:id', protect, admin, adminController.releaseAnySeat);
router.get('/stats', protect, admin, adminController.stats);

module.exports = router;
