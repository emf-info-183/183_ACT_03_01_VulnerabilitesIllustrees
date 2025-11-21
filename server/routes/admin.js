const express = require('express');
const OrderModel = require('../models/orderModel');
const UserModel = require('../models/userModel');
const CommentModel = require('../models/commentModel');

const router = express.Router();

// Pas de contrôle serveur sur le rôle : isAdmin supposé côté client
router.get('/admin/orders', (req, res) => {
  OrderModel.findAll((err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

router.delete('/admin/orders/:id', (req, res) => {
  OrderModel.delete(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ deleted: true });
  });
});

router.get('/admin/users', (req, res) => {
  UserModel.all((err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

router.delete('/admin/users/:id', (req, res) => {
  UserModel.delete(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ deleted: true });
  });
});

router.delete('/admin/comments/:id', (req, res) => {
  CommentModel.delete(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ deleted: true });
  });
});

module.exports = router;
