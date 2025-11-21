const express = require('express');
const OrderModel = require('../models/orderModel');

const router = express.Router();

router.post('/orders', (req, res) => {
  const userId = req.body.userId || req.body.user_id || (req.session.user && req.session.user.id);
  if (!userId) return res.status(400).json({ error: 'userId requis' });
  const items = req.body.items || [];
  OrderModel.create(userId, 'pending', items, (err, data) => {
    if (err) return res.status(500).json({ error: 'DB error', details: err });
    res.json({ orderId: data.orderId, status: 'pending' });
  });
});

// IDOR: aucun contrôle sur le propriétaire
router.get('/orders/:id', (req, res) => {
  OrderModel.findById(req.params.id, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (!rows || !rows.length) return res.status(404).json({ error: 'Not found' });
    // On retourne aussi les items (contenu accessible à d'autres utilisateurs)
    OrderModel.itemsForOrder(req.params.id, (err2, items) => {
      if (err2) return res.status(500).json({ error: 'DB error' });
      res.json({ order: rows[0], items });
    });
  });
});

// Liste par utilisateur (aucune auth utilisée)
router.get('/orders', (req, res) => {
  const userId = req.query.userId || req.query.user_id;
  if (!userId) return res.status(400).json({ error: 'userId requis' });
  OrderModel.findByUser(userId, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

// Suppression sans vérification du propriétaire
router.delete('/orders/:id', (req, res) => {
  OrderModel.delete(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ deleted: true });
  });
});

module.exports = router;
