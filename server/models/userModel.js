import db from '../config/db.js';

/**
 * Modèle serveur : exécute les requêtes SQL de recherche, de création et de suppression des utilisateurs.
 */
class UserModel {
  // Recherche un utilisateur avec des identifiants concaténés au SQL.
  static findByCredentialsUnsafe(username, password, cb) {
    // SQLi possible via username/password
    const sql = `SELECT * FROM users WHERE username='${username}' AND password='${password}' LIMIT 1`;
    db.query(sql, cb);
  }

  // Insère un compte utilisateur sans rôle administrateur.
  static create(username, email, password, cb) {
    const sql = 'INSERT INTO users (username, email, password, is_admin) VALUES (?, ?, ?, 0)';
    db.query(sql, [username, email, password], cb);
  }

  // Sélectionne les informations des utilisateurs sans leur mot de passe.
  static all(cb) {
    db.query('SELECT id, username, email, is_admin FROM users', cb);
  }

  // Supprime un utilisateur par son identifiant.
  static delete(id, cb) {
    db.query('DELETE FROM users WHERE id = ?', [id], cb);
  }
}

export default UserModel;

