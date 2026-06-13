let Seat = null;
let User = null;
let mem = null;

if (!global.__IN_MEMORY_DB) {
  try { Seat = require('../models/Seat'); User = require('../models/User'); } catch(e) { Seat = null }
}
try { mem = require('../data/inMemory'); } catch(e) { mem = null }

exports.getAllSeats = async (req, res) => {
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

exports.getAllUsers = async (req, res) => {
  try {
    if (global.__IN_MEMORY_DB && mem) return res.json(await mem.listUsers());
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.releaseAnySeat = async (req, res) => {
  try {
    const seatId = req.params.id;
    if (global.__IN_MEMORY_DB && mem) {
      const seat = (await mem.listSeats()).find(s => s.id === seatId || s.seatNumber === seatId);
      if (!seat) return res.status(404).json({ message: 'Seat not found' });
      const updated = await mem.updateSeat(seat.id, { status: 'available', bookedBy: null, bookedAt: null });
      return res.json({ message: 'Seat released', seat: { ...updated, _id: updated.id } });
    }

    const seat = await Seat.findById(seatId);
    if (!seat) return res.status(404).json({ message: 'Seat not found' });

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
};
