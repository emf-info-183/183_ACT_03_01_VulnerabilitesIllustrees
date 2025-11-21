const express = require('express');
const router = express.Router();
const UserModel = require('../models/userModel');

router.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  UserModel.create(username, email, password, (err, result) => {
    if (err) return res.status(500).json({ error: 'DB error', details: err });
    return res.json({ id: result.insertId, username, email });
  });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  UserModel.findByCredentialsUnsafe(username, password, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (!rows || !rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      is_admin: !!user.is_admin,
    };
    res.json({ user: req.session.user });
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user: req.session.user });
});

module.exports = router;

