import db from '../config/db.js';

/**
 * Modèle serveur : gère les requêtes SQL des commandes et les transactions portant sur leurs articles.
 */
class OrderModel {
  // Insère une commande et ses articles dans une transaction SQL.
  static create(userId, status, items, cb) {
    // Démarre l’insertion de la commande après ouverture de la transaction.
    db.beginTransaction((err) => {
      if (err) return cb(err);

      db.query(
        'INSERT INTO orders (user_id, status, created_at) VALUES (?, ?, NOW())',
        [userId, status],
        // Récupère l’identifiant créé puis prépare l’insertion des articles.
        (err2, result) => {
          // Transmet l’erreur d’insertion après annulation de la transaction.
          if (err2) return db.rollback(() => cb(err2));

          const orderId = result.insertId;
          if (!items || !items.length) {
            // Retourne l’identifiant de la commande après validation sans articles.
            return db.commit((err3) => cb(err3, { orderId }));
          }

          // Convertit un article en valeurs pour l’insertion SQL groupée.
          const values = items.map((it) => [
            orderId,
            it.product_id,
            it.quantity,
            it.price || 0,
          ]);

          db.query(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?',
            [values],
            // Valide la transaction après insertion des articles ou l’annule en cas d’erreur.
            (err4) => {
              // Transmet l’erreur des articles après annulation de la transaction.
              if (err4) return db.rollback(() => cb(err4));
              // Retourne l’identifiant de la commande et l’éventuelle erreur de validation.
              db.commit((err5) => cb(err5, { orderId }));
            }
          );
        }
      );
    });
  }

  // No ownership check: IDOR risk
  // Sélectionne une commande avec le nom de son utilisateur.
  static findById(id, cb) {
    db.query(
      'SELECT o.*, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?',
      [id],
      cb
    );
  }

  // User-scoped list (but details hidden)
  // Sélectionne les commandes d’un utilisateur par date décroissante.
  static findByUser(userId, cb) {
    db.query(
      'SELECT id, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId],
      cb
    );
  }

  // Admin list (no server-side auth check)
  // Sélectionne toutes les commandes avec le nom de leur utilisateur.
  static findAll(cb) {
    db.query(
      'SELECT o.id, o.status, o.created_at, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC',
      cb
    );
  }

  // Supprime une commande et ses articles dans une transaction SQL.
  static delete(id, cb) {
    // Démarre la suppression des articles après ouverture de la transaction.
    db.beginTransaction((err) => {
      if (err) return cb(err);
      // Supprime la commande après ses articles ou annule en cas d’erreur.
      db.query('DELETE FROM order_items WHERE order_id = ?', [id], (err2) => {
        // Transmet l’erreur de suppression des articles après annulation.
        if (err2) return db.rollback(() => cb(err2));
        // Valide la suppression de la commande ou annule en cas d’erreur.
        db.query('DELETE FROM orders WHERE id = ?', [id], (err3) => {
          // Transmet l’erreur de suppression de commande après annulation.
          if (err3) return db.rollback(() => cb(err3));
          db.commit(cb);
        });
      });
    });
  }

  // Sélectionne les articles d’une commande avec le nom des produits.
  static itemsForOrder(orderId, cb) {
    db.query(
      'SELECT oi.*, p.name FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE order_id = ?',
      [orderId],
      cb
    );
  }
}

export default OrderModel;

