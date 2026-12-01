/**
 * Contrôleur client : charge les vues HTML et adapte la navigation à la session active.
 */
export default class NavigationController {
    // Initialise le cache des vues et les références DOM de navigation.
    constructor(app) {
        this.app = app;
        this.viewCache = {};
        this.navigationId = 0;
        this.viewContainer = document.getElementById("viewContainer");
        this.sessionInfo = document.getElementById("sessionInfo");
    }

    // Charge une vue HTML et initialise son contrôleur.
    async navigate(viewName) {
        const controller = this.app.controllers[viewName];
        if (!controller) return;
        const navigationId = ++this.navigationId;
        if (!this.viewCache[viewName]) {
            const response = await fetch("views/" + viewName + ".html");
            if (!response.ok) throw new Error("Vue introuvable : " + viewName);
            this.viewCache[viewName] = await response.text();
        }
        if (navigationId !== this.navigationId) return;
        this.viewContainer.innerHTML = this.viewCache[viewName];
        await controller.mount();
    }

    // Adapte le menu et le badge utilisateur à la session active.
    updateNav() {
        const auth = this.app.controllers.auth;
        const logged = auth.isAuthenticated();
        const admin = auth.isAdmin();
        // Affiche les éléments réservés aux utilisateurs connectés.
        document.querySelectorAll(".requires-auth").forEach((el) => {
            el.classList.toggle("hidden", !logged);
        });
        // Affiche les éléments réservés aux visiteurs non connectés.
        document.querySelectorAll(".requires-guest").forEach((el) => {
            el.classList.toggle("hidden", logged);
        });
        // Affiche les éléments réservés au rôle administrateur.
        document.querySelectorAll(".requires-admin").forEach((el) => {
            el.classList.toggle("hidden", !admin);
        });
        this.sessionInfo.textContent = logged ? auth.user.username + " (" + (admin ? "admin" : "user") + ")" : "Invit?";
    }

    // Restaure la session et branche la navigation et la déconnexion.
    async mount() {
        await this.app.controllers.auth.restoreSession();
        this.updateNav();
        // Branche chaque bouton du menu sur sa vue.
        document.querySelectorAll("nav button[data-view]").forEach((button) => {
            // Ouvre la vue associée au bouton sélectionné.
            button.addEventListener("click", () => this.navigate(button.dataset.view));
        });
        // Ferme la session puis affiche le catalogue avec le menu actualisé.
        document.getElementById("logoutBtn").addEventListener("click", async () => {
            await this.app.controllers.auth.logout();
            this.updateNav();
            await this.navigate("products");
        });
        await this.navigate("products");
    }
}
