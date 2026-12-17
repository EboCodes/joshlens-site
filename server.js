const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

if (!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD) {
  console.error('Set SESSION_SECRET and ADMIN_PASSWORD in .env before starting.');
  process.exit(1);
}

const app = express();

// ✅ Middleware
app.use(cors({
  origin: (process.env.ALLOWED_ORIGINS || 'http://localhost:5000').split(','),
  credentials: true
}));
app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Sessions
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000
  }
}));


// ✅ Routes
const bookingRoutes = require('./booking');
const authRoutes = require('./auth');

app.use('/api/bookings', bookingRoutes);
app.use('/api/auth', authRoutes);

// ✅ Root test route
app.get('/', (req, res) => {
  res.send('📸 Snapshot API is running...');
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
