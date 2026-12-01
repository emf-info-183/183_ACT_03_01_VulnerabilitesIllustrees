/**
 * Contrôleur serveur : construit la réponse HTTP 404 des routes inconnues.
 */
export default class ErrorController {
  // Retourne une réponse JSON HTTP 404 pour une route inconnue.
  static notFound(req, res) {
    res.status(404).json({ error: 'Not found' });
  }
}
