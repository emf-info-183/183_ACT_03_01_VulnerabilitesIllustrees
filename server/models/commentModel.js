const db = require('../config/db');

const CommentModel = {
  forProduct: (productId, cb) => {
    db.query(
      'SELECT c.id, c.content, c.created_at, u.username FROM product_comments c LEFT JOIN users u ON u.id = c.user_id WHERE c.product_id = ? ORDER BY c.created_at DESC',
      [productId],
      cb
    );
  },

  add: (productId, userId, content, cb) => {
    const sql = 'INSERT INTO product_comments (product_id, user_id, content, created_at) VALUES (?, ?, ?, NOW())';
    db.query(sql, [productId, userId, content], cb);
  },

  delete: (id, cb) => {
    db.query('DELETE FROM product_comments WHERE id = ?', [id], cb);
  },
};

module.exports = CommentModel;
