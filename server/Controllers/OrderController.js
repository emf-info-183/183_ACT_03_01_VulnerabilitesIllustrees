import OrderModel from '../models/orderModel.js';

/**
 * Contrôleur serveur : relie les routes de commandes au modèle et construit les réponses HTTP.
 */
export default class OrderController {
  // Valide l’utilisateur et demande la création de la commande.
  static create(req, res) {
    const userId = req.body.userId || req.body.user_id || (req.session.user && req.session.user.id);
    if (!userId) return res.status(400).json({ error: 'userId requis' });
    const items = req.body.items || [];
    // Retourne l’identifiant de la commande créée ou une erreur HTTP 500.
    OrderModel.create(userId, 'pending', items, (err, data) => {
      if (err) return res.status(500).json({ error: 'DB error', details: err });
      res.status(200).json({ orderId: data.orderId, status: 'pending' });
    });
  }

  // IDOR: aucun contrôle sur le propriétaire
  // Retourne une commande et ses articles, ou une erreur HTTP.
  static findById(req, res) {
    // Vérifie le résultat SQL puis charge les articles de la commande.
    OrderModel.findById(req.params.id, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      if (!rows || !rows.length) return res.status(404).json({ error: 'Not found' });
      // On retourne aussi les items (contenu accessible à d'autres utilisateurs)
      // Retourne la commande et ses articles ou une erreur HTTP 500.
      OrderModel.itemsForOrder(req.params.id, (err2, items) => {
        if (err2) return res.status(500).json({ error: 'DB error' });
        res.status(200).json({ order: rows[0], items });
      });
    });
  }

  // Liste par utilisateur (aucune auth utilisée)
  // Retourne les commandes de l’utilisateur indiqué dans la requête.
  static list(req, res) {
    const userId = req.query.userId || req.query.user_id;
    if (!userId) return res.status(400).json({ error: 'userId requis' });
    // Retourne la liste des commandes ou une erreur HTTP 500.
    OrderModel.findByUser(userId, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json(rows);
    });
  }

  // Suppression sans vérification du propriétaire
  // Supprime la commande demandée et retourne le résultat HTTP.
  static delete(req, res) {
    // Confirme la suppression de commande ou retourne une erreur HTTP 500.
    OrderModel.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json({ deleted: true });
    });
  }
}
