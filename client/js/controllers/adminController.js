/**
 * Contrôleur client : gère la vue d’administration et les actions sur les commandes et utilisateurs.
 */
export default class AdminController {
    // Associe le contrôleur à l’application et au modèle API.
    constructor(app, model) {
        this.app = app;
        this.model = model;
    }

    // Charge et affiche les commandes et les utilisateurs administrables.
    async renderAdmin() {
        const orders = await this.model.fetchAdminOrders();
        const users = await this.model.fetchAdminUsers();
        const ordersDiv = document.getElementById("adminOrders");
        const usersDiv = document.getElementById("adminUsers");
        if (!ordersDiv || !usersDiv) return;
        ordersDiv.innerHTML = "";
        usersDiv.innerHTML = "";

        // Construit la ligne d’affichage d’une commande.
        orders.forEach((o) => {
            const row = document.createElement("div");
            row.className = "card flex justify-between";
            row.innerHTML = `
        <div>#${o.id} - ${o.username || "unk"} - ${o.status}</div>
        <button class="delOrder" data-id="${o.id}">Supprimer</button>
      `;
            ordersDiv.appendChild(row);
        });
        // Construit la ligne d’affichage d’un utilisateur.
        users.forEach((u) => {
            const row = document.createElement("div");
            row.className = "card flex justify-between";
            row.innerHTML = `
        <div>${u.username} (${u.email}) ${u.is_admin ? "[admin]" : ""}</div>
        <button class="delUser" data-id="${u.id}">Supprimer</button>
      `;
            usersDiv.appendChild(row);
        });

        // Branche chaque bouton de suppression de commande.
        ordersDiv.querySelectorAll(".delOrder").forEach((btn) =>
            // Supprime la commande sélectionnée et recharge la vue.
            btn.addEventListener("click", async () => {
                await this.model.deleteAdminOrder(btn.dataset.id);
                this.renderAdmin();
            }),
        );
        // Branche chaque bouton de suppression d’utilisateur.
        usersDiv.querySelectorAll(".delUser").forEach((btn) =>
            // Supprime l’utilisateur sélectionné et recharge la vue.
            btn.addEventListener("click", async () => {
                await this.model.deleteUser(btn.dataset.id);
                this.renderAdmin();
            }),
        );
    }

    // Affiche la vue d’administration et signale les droits insuffisants.
    mount() {
        if (!this.app.controllers.auth.isAdmin()) {
            alert("Accès admin uniquement contrôlé côté client.");
        }
        this.renderAdmin();
    }
}
