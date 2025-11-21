const db = require('../config/db');

const OrderModel = {
  create: (userId, status, items, cb) => {
    db.beginTransaction((err) => {
      if (err) return cb(err);

      db.query(
        'INSERT INTO orders (user_id, status, created_at) VALUES (?, ?, NOW())',
        [userId, status],
        (err2, result) => {
          if (err2) return db.rollback(() => cb(err2));

          const orderId = result.insertId;
          if (!items || !items.length) {
            return db.commit((err3) => cb(err3, { orderId }));
          }

          const values = items.map((it) => [
            orderId,
            it.product_id,
            it.quantity,
            it.price || 0,
          ]);

          db.query(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?',
            [values],
            (err4) => {
              if (err4) return db.rollback(() => cb(err4));
              db.commit((err5) => cb(err5, { orderId }));
            }
          );
        }
      );
    });
  },

  // No ownership check: IDOR risk
  findById: (id, cb) => {
    db.query(
      'SELECT o.*, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?',
      [id],
      cb
    );
  },

  // User-scoped list (but details hidden)
  findByUser: (userId, cb) => {
    db.query(
      'SELECT id, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId],
      cb
    );
  },

  // Admin list (no server-side auth check)
  findAll: (cb) => {
    db.query(
      'SELECT o.id, o.status, o.created_at, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC',
      cb
    );
  },

  delete: (id, cb) => {
    db.beginTransaction((err) => {
      if (err) return cb(err);
      db.query('DELETE FROM order_items WHERE order_id = ?', [id], (err2) => {
        if (err2) return db.rollback(() => cb(err2));
        db.query('DELETE FROM orders WHERE id = ?', [id], (err3) => {
          if (err3) return db.rollback(() => cb(err3));
          db.commit(cb);
        });
      });
    });
  },

  itemsForOrder: (orderId, cb) => {
    db.query(
      'SELECT oi.*, p.name FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE order_id = ?',
      [orderId],
      cb
    );
  },
};

module.exports = OrderModel;

