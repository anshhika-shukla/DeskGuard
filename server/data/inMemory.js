const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

let users = [];
let seats = [];

const init = async () => {
  users = [];
  seats = [];
  // create admin
  const hashed = await bcrypt.hash('adminpass', 10);
  users.push({ id: uuidv4(), name: 'Admin', email: 'admin@deskguard.local', password: hashed, role: 'admin' });
  const rows = ['A','B','C','D'];
  for (const r of rows) {
    for (let i=1;i<=8;i++) {
      seats.push({ id: uuidv4(), seatNumber: `${r}${i}`, status: 'available', bookedBy: null, bookedAt: null });
    }
  }
}

// Users
const createUser = async ({ name, email, password, role='student' }) => {
  const id = uuidv4();
  const hashed = await bcrypt.hash(password, 10);
  const user = { id, name, email, password: hashed, role };
  users.push(user);
  return { ...user };
}

const findUserByEmail = async (email) => users.find(u => u.email === email) || null;
const findUserById = async (id) => users.find(u => u.id === id) || null;
const listUsers = async () => users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role }));

// Seats
const listSeats = async () => seats.map(s => ({ ...s }));
const findSeatByNumber = async (seatNumber) => seats.find(s => s.seatNumber === seatNumber) || null;
const findSeatById = async (id) => seats.find(s => s.id === id) || null;
const findSeat = async (query) => {
  // support bookedBy query
  if (query.bookedBy) return seats.find(s => s.bookedBy === query.bookedBy) || null;
  return null;
}

const createSeat = async ({ seatNumber, status='available' }) => {
  const seat = { id: uuidv4(), seatNumber, status, bookedBy: null, bookedAt: null };
  seats.push(seat);
  return { ...seat };
}

const updateSeat = async (id, data) => {
  const seat = seats.find(s => s.id === id);
  if (!seat) return null;
  Object.assign(seat, data);
  return { ...seat };
}

const countSeats = async (filter={}) => {
  if (!filter || Object.keys(filter).length===0) return seats.length;
  return seats.filter(s => {
    for (const k of Object.keys(filter)) {
      if (s[k] !== filter[k]) return false;
    }
    return true;
  }).length;
}

module.exports = {
  init,
  createUser,
  findUserByEmail,
  findUserById,
  listUsers,
  listSeats,
  findSeatByNumber,
  findSeatById,
  findSeat,
  createSeat,
  updateSeat,
  countSeats
};
