const express = require('express');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { createToken } = require('../middleware/auth');

const router = express.Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many attempts. Try again in 15 minutes.' }
});

router.post('/login', limiter, async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = await User.findOne({ username });
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ message: 'Wrong username or password' });
  }
  res.json({ token: createToken(user), username: user.username });
});

module.exports = router;
