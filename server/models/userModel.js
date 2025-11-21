const db = require('../config/db');

const UserModel = {
  findByCredentialsUnsafe: (username, password, cb) => {
    // SQLi possible via username/password
    const sql = `SELECT * FROM users WHERE username='${username}' AND password='${password}' LIMIT 1`;
    db.query(sql, cb);
  },

  create: (username, email, password, cb) => {
    const sql = 'INSERT INTO users (username, email, password, is_admin) VALUES (?, ?, ?, 0)';
    db.query(sql, [username, email, password], cb);
  },

  all: (cb) => {
    db.query('SELECT id, username, email, is_admin FROM users', cb);
  },

  delete: (id, cb) => {
    db.query('DELETE FROM users WHERE id = ?', [id], cb);
  },
};

module.exports = UserModel;

