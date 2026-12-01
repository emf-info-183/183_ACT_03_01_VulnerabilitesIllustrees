import UserModel from '../models/userModel.js';

/**
 * Contrôleur serveur : traite l’inscription, l’authentification et la session, puis construit les réponses HTTP.
 */
export default class AuthController {
  // Valide les champs d’inscription et demande la création du compte.
  static register(req, res) {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    // Retourne le compte créé ou une erreur HTTP 500.
    UserModel.create(username, email, password, (err, result) => {
      if (err) return res.status(500).json({ error: 'DB error', details: err });
      return res.status(200).json({ id: result.insertId, username, email });
    });
  }

  // Vérifie les identifiants et enregistre l’utilisateur en session.
  static login(req, res) {
    const { username, password } = req.body;
    // Traite le résultat SQL et initialise la session si les identifiants correspondent.
    UserModel.findByCredentialsUnsafe(username, password, (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      if (!rows || !rows.length) return res.status(401).json({ error: 'Invalid credentials' });

      const user = rows[0];
      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        is_admin: !!user.is_admin,
      };
      res.status(200).json({ user: req.session.user });
    });
  }

  // Détruit la session courante et confirme la déconnexion.
  static logout(req, res) {
    // Confirme la fin de la demande de destruction de session.
    req.session.destroy(() => {
      res.status(200).json({ ok: true });
    });
  }

  // Retourne l’utilisateur connecté ou une réponse HTTP 401.
  static me(req, res) {
    if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
    res.status(200).json({ user: req.session.user });
  }
}
