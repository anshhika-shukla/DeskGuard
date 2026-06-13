require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const seatRoutes = require('./routes/seatRoutes');
const adminRoutes = require('./routes/adminRoutes');

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const app = express();

// Security middlewares
app.use(helmet());
app.use(mongoSanitize());
app.use(xss());
app.use(cors({ origin: true, methods: ['GET','POST','PUT','DELETE','OPTIONS'] }));
app.use(express.json({ limit: '10kb' }));

// simple rate limiter
const limiter = rateLimit({ windowMs: 60 * 1000, max: 120 });
app.use(limiter);

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/admin', adminRoutes);

// Serve client build in production
const path = require('path');
if (process.env.NODE_ENV === 'production') {
  const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

app.get('/', (req, res) => res.send({ ok: true, message: 'DeskGuard API' }));

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 5000;

function startServer(port, attempts = 0) {
	const server = app.listen(port, () => console.log(`Server running on port ${port}`));
	server.on('error', (err) => {
		if (err.code === 'EADDRINUSE' && attempts < 5) {
			const nextPort = port + 1;
			console.warn(`Port ${port} in use, trying ${nextPort}...`);
			setTimeout(() => startServer(nextPort, attempts + 1), 500);
		} else {
			console.error('Server failed to start:', err);
			process.exit(1);
		}
	});
}

startServer(DEFAULT_PORT);
