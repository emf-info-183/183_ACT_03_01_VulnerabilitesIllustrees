import db from '../config/db.js';

/**
 * Modèle serveur : exécute les requêtes SQL de lecture, d’ajout et de suppression des commentaires.
 */
class CommentModel {
  // Sélectionne les commentaires d’un produit avec leur auteur.
  static forProduct(productId, cb) {
    db.query(
      'SELECT c.id, c.content, c.created_at, u.username FROM product_comments c LEFT JOIN users u ON u.id = c.user_id WHERE c.product_id = ? ORDER BY c.created_at DESC',
      [productId],
      cb
    );
  }

  // Insère un commentaire associé à un produit et à un utilisateur.
  static add(productId, userId, content, cb) {
    const sql = 'INSERT INTO product_comments (product_id, user_id, content, created_at) VALUES (?, ?, ?, NOW())';
    db.query(sql, [productId, userId, content], cb);
  }

  // Supprime un commentaire par son identifiant.
  static delete(id, cb) {
    db.query('DELETE FROM product_comments WHERE id = ?', [id], cb);
  }
}

export default CommentModel;
