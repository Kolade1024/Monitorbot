const bcrypt = require('bcryptjs');
const db = require('../db');

const findByUsername = (username) =>
  db.prepare('SELECT * FROM users WHERE username = ?').get(username.toLowerCase());

const createUser = (username, password) => {
  const passwordHash = bcrypt.hashSync(password, 10);
  return db
    .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(username.toLowerCase(), passwordHash);
};

const verifyUser = (username, password) => {
  const user = findByUsername(username);
  if (!user) return null;
  const matches = bcrypt.compareSync(password, user.password_hash);
  if (!matches) return null;
  return { id: user.id, username: user.username };
};

module.exports = {
  findByUsername,
  createUser,
  verifyUser
};
