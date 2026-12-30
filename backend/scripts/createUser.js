// Creates a login, or changes its password.
// Set LOGIN_USERNAME and LOGIN_PASSWORD (12 characters or more), then run: npm run create-user
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function main() {
  const username = (process.env.LOGIN_USERNAME || '').trim().toLowerCase();
  const password = process.env.LOGIN_PASSWORD || '';
  if (!username) throw new Error('Set LOGIN_USERNAME.');
  if (password.length < 12) throw new Error('Set LOGIN_PASSWORD with 12 characters or more.');

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_management');
  const passwordHash = await User.hashPassword(password);
  await User.updateOne({ username }, { username, passwordHash }, { upsert: true });
  console.log(`${username} can now sign in.`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
