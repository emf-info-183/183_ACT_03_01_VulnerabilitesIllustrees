import db from '../config/db.js';

/**
 * Modèle serveur : exécute les requêtes SQL de recherche et de consultation des produits.
 */
class ProductModel {
  // Sélectionne les produits avec un filtre SQL concaténé non sécurisé.
  static getAllUnsafe(search, cb) {
    let sql = 'SELECT * FROM products';
    if (search) {
      // SQLi possible here via search
      sql += ` WHERE name LIKE '%${search}%' OR description LIKE '%${search}%'`;
    }
    db.query(sql, cb);
  }

  // Sélectionne un produit par son identifiant avec une requête paramétrée.
  static findById(id, cb) {
    db.query('SELECT * FROM products WHERE id = ?', [id], cb);
  }
}

export default ProductModel;

