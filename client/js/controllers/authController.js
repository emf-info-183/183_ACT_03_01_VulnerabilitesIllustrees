/**
 * Contrôleur client : gère les formulaires d’authentification et l’état local de la session.
 */
export default class AuthController {
    // Associe le contrôleur à l’application et au modèle API.
    constructor(app, model) {
        this.app = app;
        this.model = model;
    }

    user = null;

    // Récupère la session serveur ou réinitialise l’utilisateur local.
    async restoreSession() {
        try {
            this.user = (await this.model.me()).user;
        } catch (error) {
            this.user = null;
        }
    }

    // Ferme la session serveur et efface l’utilisateur local.
    async logout() {
        await this.model.logout();
        this.user = null;
    }

    // Indique si un utilisateur est connecté.
    isAuthenticated() {
        return !!this.user;
    }
    // Indique si l’utilisateur possède le rôle administrateur.
    isAdmin() {
        return !!this.user?.is_admin;
    }

    // Branche les formulaires de connexion et d’inscription.
    mount() {
        const loginForm = document.getElementById("loginForm");
        const registerForm = document.getElementById("registerForm");
        if (!loginForm || !registerForm) return;

        // Authentifie l’utilisateur puis actualise le menu et la vue.
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const { username, password } = e.target;
            try {
                this.user = (await this.model.login(username.value, password.value)).user;
                await this.restoreSession();
                this.app.updateNav();
                this.app.navigate("products");
            } catch (err) {
                alert("Login failed");
            }
        });

        // Crée le compte puis réinitialise le formulaire d’inscription.
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const { username, email, password } = e.target;
            await this.model.register(username.value, email.value, password.value);
            alert("Compte créé. Connecte-toi.");
            e.target.reset();
        });
    }
}
