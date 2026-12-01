import ProductModel from '../models/productModel.js';
import CommentModel from '../models/commentModel.js';

/**
 * Contrôleur serveur : relie les routes de produits et commentaires aux modèles et construit les réponses HTTP.
 */
export default class ProductController {
  // Retourne les produits correspondant au filtre de recherche.
  static list(req, res) {
    const search = req.query.search || '';
    // Retourne les produits trouvés ou une erreur HTTP 500.
    ProductModel.getAllUnsafe(search, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error', details: err });
      res.status(200).json(rows);
    });
  }

  // Retourne le produit demandé ou une réponse HTTP 404.
  static findById(req, res) {
    // Retourne le produit trouvé ou le code HTTP correspondant à l’erreur.
    ProductModel.findById(req.params.id, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      if (!rows || !rows.length) return res.status(404).json({ error: 'Not found' });
      res.status(200).json(rows[0]);
    });
  }

  // Retourne les commentaires du produit demandé.
  static listComments(req, res) {
    // Retourne les commentaires ou une erreur HTTP 500.
    CommentModel.forProduct(req.params.id, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      // Stored XSS: content is returned unsanitized
      res.status(200).json(rows);
    });
  }

  // Enregistre un commentaire et retourne son identifiant.
  static addComment(req, res) {
    const userId = req.session.user ? req.session.user.id : null;
    const { content } = req.body;
    // Retourne l’identifiant du commentaire créé ou une erreur HTTP 500.
    CommentModel.add(req.params.id, userId, content, (err, result) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json({ id: result.insertId, content });
    });
  }
}
