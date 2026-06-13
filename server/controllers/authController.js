const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
let User = null;
let mem = null;

if (!global.__IN_MEMORY_DB) {
  try { User = require('../models/User'); } catch(e) { User = null }
}
try { mem = require('../data/inMemory'); } catch(e) { mem = null }

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'dev_secret_local';
  return jwt.sign({ id: user._id, role: user.role }, secret, { expiresIn: '7d' });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

    if (global.__IN_MEMORY_DB && mem) {
      const existing = await mem.findUserByEmail(email);
      if (existing) return res.status(400).json({ message: 'Email already registered' });
      const user = await mem.createUser({ name, email, password });
      const token = generateToken({ _id: user.id, role: user.role });
      return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    const token = generateToken(user);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    try { require('fs').appendFileSync('error.log', `[${new Date().toISOString()}] ${err.stack || err}\n`); } catch(e){}
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'All fields required' });

    if (global.__IN_MEMORY_DB && mem) {
      const user = await mem.findUserByEmail(email);
      console.log('authController.login: using in-memory user', !!user);
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ message: 'Invalid credentials' });
      const token = generateToken({ _id: user.id, role: user.role });
      console.log('authController.login: generated token for in-memory user');
      return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    }

    const user = await User.findOne({ email });
    console.log('authController.login: found user in DB?', !!user);
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = generateToken(user);
    console.log('authController.login: generated token for DB user');
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
