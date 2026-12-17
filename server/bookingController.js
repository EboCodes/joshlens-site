const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const bookingsFile = path.join(__dirname, 'data', 'bookings.json');

function readAll() {
  if (!fs.existsSync(bookingsFile)) return [];
  return JSON.parse(fs.readFileSync(bookingsFile, 'utf-8') || '[]');
}

function writeAll(bookings) {
  fs.mkdirSync(path.dirname(bookingsFile), { recursive: true });
  fs.writeFileSync(bookingsFile, JSON.stringify(bookings, null, 2));
}

const SESSIONS = ['Wedding', 'Portrait', 'Event'];
const clean = (v, max) => String(v || '').trim().slice(0, max);

exports.createBooking = (req, res) => {
  const name = clean(req.body.name, 100);
  const email = clean(req.body.email, 150);
  const date = clean(req.body.date, 10);
  const session = clean(req.body.session || req.body.package, 40);
  const notes = clean(req.body.notes, 2000);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !SESSIONS.includes(session)) {
    return res.status(400).json({ error: 'Please send a name, a valid email, a date and a session type.' });
  }

  try {
    const bookings = readAll();
    const booking = { id: crypto.randomUUID(), name, email, date, session, notes, createdAt: new Date().toISOString() };
    bookings.push(booking);
    writeAll(bookings);
    res.status(201).json({ message: 'Booking received.', id: booking.id });
  } catch (err) {
    console.error('Failed to save booking:', err.message);
    res.status(500).json({ error: 'Failed to save booking.' });
  }
};

exports.getBookings = (req, res) => {
  try {
    res.json(readAll());
  } catch (err) {
    console.error('Failed to load bookings:', err.message);
    res.status(500).json({ error: 'Failed to load bookings.' });
  }
};

exports.deleteBooking = (req, res) => {
  try {
    const bookings = readAll();
    const next = bookings.filter((b) => b.id !== req.params.id);
    if (next.length === bookings.length) return res.status(404).json({ error: 'Booking not found.' });
    writeAll(next);
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to delete booking:', err.message);
    res.status(500).json({ error: 'Failed to delete booking.' });
  }
};
