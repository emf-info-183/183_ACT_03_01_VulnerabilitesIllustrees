import OrderModel from '../models/orderModel.js';
import UserModel from '../models/userModel.js';
import CommentModel from '../models/commentModel.js';

/**
 * Contrôleur serveur : traite les requêtes d’administration et construit les réponses HTTP.
 */
export default class AdminController {
  // Pas de contrôle serveur sur le rôle : isAdmin supposé côté client
  // Retourne toutes les commandes avec leur utilisateur.
  static listOrders(req, res) {
    // Retourne les commandes ou une erreur HTTP 500.
    OrderModel.findAll((err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json(rows);
    });
  }

  // Supprime la commande demandée et retourne le résultat HTTP.
  static deleteOrder(req, res) {
    // Confirme la suppression de commande ou retourne une erreur HTTP 500.
    OrderModel.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json({ deleted: true });
    });
  }

  // Retourne la liste des utilisateurs.
  static listUsers(req, res) {
    // Retourne les utilisateurs ou une erreur HTTP 500.
    UserModel.all((err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json(rows);
    });
  }

  // Supprime l’utilisateur demandé et retourne le résultat HTTP.
  static deleteUser(req, res) {
    // Confirme la suppression d’utilisateur ou retourne une erreur HTTP 500.
    UserModel.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json({ deleted: true });
    });
  }

  // Supprime le commentaire demandé et retourne le résultat HTTP.
  static deleteComment(req, res) {
    // Confirme la suppression de commentaire ou retourne une erreur HTTP 500.
    CommentModel.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.status(200).json({ deleted: true });
    });
  }
}
