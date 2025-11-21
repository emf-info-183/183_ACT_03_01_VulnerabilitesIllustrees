const express = require('express');
const ProductModel = require('../models/productModel');
const CommentModel = require('../models/commentModel');

const router = express.Router();

router.get('/products', (req, res) => {
  const search = req.query.search || '';
  ProductModel.getAllUnsafe(search, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error', details: err });
    res.json(rows);
  });
});

router.get('/products/:id', (req, res) => {
  ProductModel.findById(req.params.id, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (!rows || !rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  });
});

router.get('/products/:id/comments', (req, res) => {
  CommentModel.forProduct(req.params.id, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    // Stored XSS: content is returned unsanitized
    res.json(rows);
  });
});

router.post('/products/:id/comments', (req, res) => {
  const userId = req.session.user ? req.session.user.id : null;
  const { content } = req.body;
  CommentModel.add(req.params.id, userId, content, (err, result) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ id: result.insertId, content });
  });
});

module.exports = router;

