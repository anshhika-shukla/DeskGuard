const jwt = require('jsonwebtoken');
let User = null;
let mem = null;
try { User = require('../models/User'); } catch(e) { User = null }
try { mem = require('../data/inMemory'); } catch(e) { mem = null }

exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: 'No token provided' });

    const token = header.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided' });

    const secret = process.env.JWT_SECRET || 'dev_secret_local';
    const decoded = jwt.verify(token, secret);
    if (global.__IN_MEMORY_DB && mem) {
      const u = await mem.findUserById(decoded.id);
      if (!u) return res.status(401).json({ message: 'Invalid token' });
      req.user = { id: u.id, role: u.role };
    } else {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return res.status(401).json({ message: 'Invalid token' });
      req.user = { id: user._id.toString(), role: user.role };
    }
    next();
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: 'Not authorized' });
  }
};

exports.admin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Not authorized' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
};
