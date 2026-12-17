const express = require('express');
const crypto = require('crypto');
const router = express.Router();

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// Simple in-memory throttle: 5 failed attempts per IP per 15 minutes.
const failures = new Map();
const WINDOW_MS = 15 * 60 * 1000;

router.post('/login', (req, res) => {
  const ip = req.ip;
  const now = Date.now();
  const rec = failures.get(ip) || { count: 0, since: now };
  if (now - rec.since > WINDOW_MS) { rec.count = 0; rec.since = now; }
  if (rec.count >= 5) return res.status(429).json({ error: 'Too many attempts. Try again later.' });

  const expected = process.env.ADMIN_PASSWORD;
  if (expected && typeof req.body.password === 'string' && safeEqual(req.body.password, expected)) {
    failures.delete(ip);
    return req.session.regenerate((err) => {
      if (err) return res.status(500).json({ error: 'Session error' });
      req.session.authenticated = true;
      res.json({ success: true });
    });
  }

  rec.count += 1;
  failures.set(ip, rec);
  res.status(401).json({ error: 'Invalid password' });
});

router.get('/check', (req, res) => {
  res.json({ authenticated: req.session.authenticated === true });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

function requireAdmin(req, res, next) {
  if (req.session && req.session.authenticated === true) return next();
  res.status(401).json({ error: 'Not signed in' });
}

module.exports = router;
module.exports.requireAdmin = requireAdmin;
