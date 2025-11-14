const express = require('express');
const { verifyUser } = require('../services/userService');

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }

  const user = verifyUser(username, password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  req.session.user = user;
  res.json({ message: 'Logged in', user });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

router.get('/me', (req, res) => {
  if (!req.session?.user) return res.status(401).json({ message: 'Not authenticated' });
  res.json(req.session.user);
});

module.exports = router;
