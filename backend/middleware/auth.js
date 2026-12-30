const jwt = require('jsonwebtoken');
const User = require('../models/User');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Add it to backend/.env.');
}

const createToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '8h' });

const requireLogin = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    if (!(await User.exists({ _id: id }))) throw new Error('No such user');
    next();
  } catch {
    res.status(401).json({ message: 'Please sign in' });
  }
};

module.exports = { createToken, requireLogin };
