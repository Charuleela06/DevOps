const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prismaClient');
const auth = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not configured');

  return jwt.sign(
    { email: user.email },
    secret,
    { subject: user.id, expiresIn: '7d' }
  );
}

router.post('/signup', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email) return res.status(400).json({ success: false, error: 'Email is required' });
    if (!password || password.length < 6) return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ success: false, error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, passwordHash } });

    const token = signToken(user);
    return res.json({ success: true, token, user: { id: user.id, email: user.email } });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email) return res.status(400).json({ success: false, error: 'Email is required' });
    if (!password) return res.status(400).json({ success: false, error: 'Password is required' });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ success: false, error: 'Invalid email or password' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ success: false, error: 'Invalid email or password' });

    const token = signToken(user);
    return res.json({ success: true, token, user: { id: user.id, email: user.email } });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', auth, async (req, res) => {
  return res.json({ success: true, user: { id: req.user.id, email: req.user.email } });
});

module.exports = router;
