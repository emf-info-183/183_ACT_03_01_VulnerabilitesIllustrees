/**
 * Contrôleur client : relie la consultation et la suppression des commandes aux appels du modèle API.
 */
export default class OrdersController {
    // Associe le contrôleur à l’application et au modèle API.
    constructor(app, model) {
        this.app = app;
        this.model = model;
    }

    // Charge et affiche les commandes de l’utilisateur indiqué.
    async renderOrders() {
        const userInput = document.getElementById("ordersUserId");
        const userId = userInput && userInput.value ? userInput.value : this.app.controllers.auth.user && this.app.controllers.auth.user.id;
        if (!userId) {
            alert("Indique un userId pour lister les commandes");
            return;
        }
        const orders = await this.model.fetchMyOrders(userId);
        const list = document.getElementById("ordersList");
        if (!list) return;
        list.innerHTML = "";
        // Construit la carte d’affichage d’une commande.
        orders.forEach((o) => {
            const card = document.createElement("div");
            card.className = "card flex justify-between";
            card.innerHTML = `
        <div>
          <div>#${o.id}</div>
          <div class="muted">${new Date(o.created_at).toLocaleString()}</div>
        </div>
        <div class="flex">
          <span class="pill">${o.status}</span>
          <button class="delete" data-id="${o.id}">Supprimer</button>
        </div>
      `;
            list.appendChild(card);
        });
        // Branche chaque bouton de suppression de commande.
        list.querySelectorAll(".delete").forEach((btn) =>
            // Supprime la commande sélectionnée et recharge la liste.
            btn.addEventListener("click", async () => {
                await this.model.deleteOrder(btn.dataset.id);
                this.renderOrders();
            }),
        );
    }

    // Affiche les détails JSON de la commande demandée.
    async renderOrderDetails(id) {
        const panel = document.getElementById("orderDetails");
        const pre = document.getElementById("orderDetailsContent");
        if (!panel || !pre) return;
        try {
            const data = await this.model.fetchOrderDetails(id);
            pre.textContent = JSON.stringify(data, null, 2);
            panel.classList.remove("hidden");
        } catch (e) {
            alert("Non trouvé ou erreur");
        }
    }

    // Initialise la liste et les actions de consultation des commandes.
    mount() {
        const userInput = document.getElementById("ordersUserId");
        if (userInput && this.app.controllers.auth.user && this.app.controllers.auth.user.id) {
            userInput.value = this.app.controllers.auth.user.id;
        }
        this.renderOrders();
        const reloadBtn = document.getElementById("reloadOrders");
        if (reloadBtn) {
            // Recharge les commandes pour l’utilisateur saisi.
            reloadBtn.onclick = () => this.renderOrders();
        }
        const inspectBtn = document.getElementById("inspectOrderBtn");
        const closeBtn = document.getElementById("closeDetails");
        if (inspectBtn) {
            // Affiche les détails de la commande dont l’identifiant est saisi.
            inspectBtn.onclick = () => {
                const input = document.getElementById("orderInspectId");
                const id = input && input.value;
                if (id) this.renderOrderDetails(id);
            };
        }
        if (closeBtn) {
            // Masque le panneau des détails de commande.
            closeBtn.onclick = () => {
                document.getElementById("orderDetails").classList.add("hidden");
            };
        }
    }
}
