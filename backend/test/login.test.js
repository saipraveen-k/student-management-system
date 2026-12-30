// Needs MONGODB_URI (an empty database whose name ends in _ci), JWT_SECRET and PORT.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');

const url = `http://127.0.0.1:${process.env.PORT}`;
const student = {
  studentId: 'T1', name: 'Asha (test)', email: 'asha@example.com', phone: '9000000000',
  department: 'CSE', year: '2', address: 'Kakinada'
};
let token;

const call = (method, path, body, auth = token) => fetch(url + path, {
  method,
  headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth}` }) },
  body: body && JSON.stringify(body)
});

before(async () => {
  assert.match(process.env.MONGODB_URI || '', /_ci$/, 'use a database whose name ends in _ci');
  require('../server');
  const User = require('../models/User');
  await mongoose.connection.asPromise();
  await mongoose.connection.dropDatabase();
  await User.create({ username: 'office', passwordHash: await User.hashPassword('a long password') });
});

after(() => setTimeout(() => process.exit(), 100));

test('nothing can be read or changed without signing in', async () => {
  assert.equal((await call('GET', '/api/students', null, '')).status, 401);
  assert.equal((await call('POST', '/api/students', student, '')).status, 401);
  assert.equal((await call('DELETE', '/api/students/x', null, 'forged')).status, 401);
});

test('a wrong password or a query object is refused', async () => {
  assert.equal((await call('POST', '/api/auth/login', { username: 'office', password: 'no' }, '')).status, 401);
  assert.equal((await call('POST', '/api/auth/login', { username: { $ne: null }, password: { $ne: null } }, '')).status, 401);
});

test('signed-in staff can manage students', async () => {
  const login = await call('POST', '/api/auth/login', { username: 'Office', password: 'a long password' }, '');
  assert.equal(login.status, 200);
  token = (await login.json()).token;

  const created = await call('POST', '/api/students', student);
  assert.equal(created.status, 201);
  const { _id } = await created.json();

  const changed = await call('PUT', `/api/students/${_id}`, { ...student, year: '3' });
  assert.equal((await changed.json()).year, '3');

  const found = await call('GET', `/api/students/search/${encodeURIComponent('(test)')}`);
  assert.equal((await found.json()).length, 1);
  assert.equal((await call('DELETE', `/api/students/${_id}`)).status, 200);
  assert.deepEqual(await (await call('GET', '/api/students')).json(), []);
});
