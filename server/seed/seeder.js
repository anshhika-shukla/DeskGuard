require('dotenv').config();
const connectDB = require('../config/db');
const bcrypt = require('bcrypt');

const seed = async () => {
  await connectDB();
  try {
    if (global.__IN_MEMORY_DB) {
      const mem = require('../data/inMemory');
      // mem.init already called from connectDB
      console.log('In-memory DB already initialized');
      return process.exit(0);
    }

    const Seat = require('../models/Seat');
    const User = require('../models/User');

    // create admin user if not exists
    const adminEmail = 'admin@deskguard.local';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const hashed = await bcrypt.hash('adminpass', 10);
      admin = await User.create({ name: 'Admin', email: adminEmail, password: hashed, role: 'admin' });
      console.log('Admin user created:', adminEmail);
    }

    // seed seats
    const seats = [];
    const rows = ['A', 'B', 'C', 'D'];
    for (const r of rows) {
      for (let i = 1; i <= 8; i++) {
        seats.push({ seatNumber: `${r}${i}`, status: 'available' });
      }
    }

    for (const s of seats) {
      const exists = await Seat.findOne({ seatNumber: s.seatNumber });
      if (!exists) {
        await Seat.create(s);
      }
    }

    console.log('Seats seeded');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
