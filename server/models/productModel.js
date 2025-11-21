const db = require('../config/db');

const ProductModel = {
  getAllUnsafe: (search, cb) => {
    let sql = 'SELECT * FROM products';
    if (search) {
      // SQLi possible here via search
      sql += ` WHERE name LIKE '%${search}%' OR description LIKE '%${search}%'`;
    }
    db.query(sql, cb);
  },

  findById: (id, cb) => {
    db.query('SELECT * FROM products WHERE id = ?', [id], cb);
  },
};

module.exports = ProductModel;

