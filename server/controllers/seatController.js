let Seat = null;
let mongoose = null;
let mem = null;

if (!global.__IN_MEMORY_DB) {
  try { Seat = require('../models/Seat'); mongoose = require('mongoose'); } catch(e) { Seat = null }
}
try { mem = require('../data/inMemory'); } catch(e) { mem = null }

exports.getSeats = async (req, res) => {
  try {
    if (global.__IN_MEMORY_DB && mem) {
      const raw = await mem.listSeats();
      const norm = raw.map(s => ({ ...s, _id: s.id }));
      return res.json(norm);
    }
    const seats = await Seat.find().populate('bookedBy', 'name email');
    res.json(seats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.stats = async (req, res) => {
  try {
    if (global.__IN_MEMORY_DB && mem) {
      const total = await mem.countSeats();
      const available = await mem.countSeats({ status: 'available' });
      const occupied = await mem.countSeats({ status: 'occupied' });
      const away = await mem.countSeats({ status: 'away' });
      return res.json({ total, available, occupied, away });
    }
    const total = await Seat.countDocuments();
    const available = await Seat.countDocuments({ status: 'available' });
    const occupied = await Seat.countDocuments({ status: 'occupied' });
    const away = await Seat.countDocuments({ status: 'away' });
    res.json({ total, available, occupied, away });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

exports.bookSeat = async (req, res) => {
  try {
    const seatId = req.params.id;
    const userId = req.user.id;

    if (global.__IN_MEMORY_DB && mem) {
      const existing = await mem.findSeat({ bookedBy: userId });
      if (existing) return res.status(400).json({ message: 'You already have a booked seat' });
      const seat = await mem.findSeatById(seatId) || await mem.findSeatByNumber(seatId);
      // mem ids are uuid; support seatId being seat._id (from frontend) or seatNumber
      let target = seat;
      if (!target) target = (await mem.listSeats()).find(s => s.seatNumber === seatId || s.id === seatId);
      if (!target) return res.status(404).json({ message: 'Seat not found' });
      if (target.status === 'occupied') return res.status(400).json({ message: 'Seat already occupied' });
      const updated = await mem.updateSeat(target.id, { status: 'occupied', bookedBy: userId, bookedAt: new Date().toISOString() });
      return res.json({ ...updated, _id: updated.id });
    }

    // MongoDB path - use atomic findOneAndUpdate to prevent races
    const existing = await Seat.findOne({ bookedBy: userId });
    if (existing) return res.status(400).json({ message: 'You already have a booked seat' });

    const updated = await Seat.findOneAndUpdate(
      { _id: seatId, status: 'available' },
      { $set: { status: 'occupied', bookedBy: mongoose.Types.ObjectId(userId), bookedAt: new Date() } },
      { new: true }
    ).populate('bookedBy', 'name email');

    if (!updated) {
      return res.status(400).json({ message: 'Seat not available' });
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.releaseSeat = async (req, res) => {
  try {
    const seatId = req.params.id;
    if (global.__IN_MEMORY_DB && mem) {
      const seat = (await mem.listSeats()).find(s => s.id === seatId || s.seatNumber === seatId);
      if (!seat) return res.status(404).json({ message: 'Seat not found' });
      if (seat.bookedBy && seat.bookedBy !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Not authorized to release this seat' });
      const updated = await mem.updateSeat(seat.id, { status: 'available', bookedBy: null, bookedAt: null });
      return res.json({ message: 'Seat released', seat: { ...updated, _id: updated.id } });
    }

    const seat = await Seat.findById(seatId);
    if (!seat) return res.status(404).json({ message: 'Seat not found' });

    // Only allow release if user booked it or if admin (handled in admin routes)
    if (seat.bookedBy && seat.bookedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to release this seat' });
    }

    seat.status = 'available';
    seat.bookedBy = null;
    seat.bookedAt = null;
    await seat.save();

    res.json({ message: 'Seat released', seat });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.myBooking = async (req, res) => {
  try {
    if (global.__IN_MEMORY_DB && mem) {
      const booking = (await mem.listSeats()).find(s => s.bookedBy === req.user.id) || null;
      if (!booking) return res.json(null);
      return res.json({ ...booking, _id: booking.id });
    }
    const booking = await Seat.findOne({ bookedBy: req.user.id }).populate('bookedBy', 'name email');
    res.json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
