/**
 * Contrôleur client : gère le panier local, son affichage et l’envoi des commandes au modèle API.
 */
export default class CartController {
    // Associe le contrôleur à l’application et au modèle API.
    constructor(app, model) {
        this.app = app;
        this.model = model;
    }

    items = [];

    // Ajoute un produit au panier ou incrémente sa quantité.
    add(product) {
        // Repère l’article correspondant au produit ajouté.
        const existing = this.items.find((item) => item.id === product.id);
        if (existing) existing.quantity += 1;
        else this.items.push({ ...product, quantity: 1 });
    }

    // Retire du panier le produit indiqué.
    remove(productId) {
        // Conserve les articles dont l’identifiant diffère du produit retiré.
        this.items = this.items.filter((item) => item.id !== productId);
    }

    // Affiche les articles du panier et leurs boutons de suppression.
    renderCart() {
        const list = document.getElementById("cartList");
        if (!list) return;
        list.innerHTML = "";
        if (!this.items.length) {
            list.innerHTML = '<div class="muted">Panier vide</div>';
            return;
        }
        // Construit la ligne d’affichage d’un article du panier.
        this.items.forEach((item) => {
            const row = document.createElement("div");
            row.className = "flex justify-between";
            const price = Number(item.price);
            const priceLabel = Number.isFinite(price) ? price.toFixed(2) : "0.00";
            row.innerHTML = `
        <div>${item.name} x ${item.quantity}</div>
        <div class="flex">
          <span>${priceLabel} EUR</span>
          <button class="remove" data-id="${item.id}">Supprimer</button>
        </div>
      `;
            list.appendChild(row);
        });
        // Branche chaque bouton de retrait du panier.
        list.querySelectorAll(".remove").forEach((btn) => {
            // Retire l’article sélectionné et actualise le panier.
            btn.addEventListener("click", () => {
                this.remove(parseInt(btn.dataset.id, 10));
                this.renderCart();
            });
        });
    }

    // Affiche le panier et branche la validation de commande.
    mount() {
        this.renderCart();
        const checkoutBtn = document.getElementById("checkoutBtn");
        if (checkoutBtn) {
            // Envoie la commande et vide le panier uniquement après réussite.
            checkoutBtn.onclick = async () => {
                if (!this.items.length) return alert("Panier vide");
                const userId = this.app.controllers.auth.user && this.app.controllers.auth.user.id ? this.app.controllers.auth.user.id : window.prompt("userId pour la commande ?");
                if (!userId) return;
                try {
                    // Convertit chaque article au format attendu par l’API des commandes.
                    const items = this.items.map((item) => ({
                        product_id: item.id,
                        quantity: item.quantity,
                        price: item.price,
                    }));
                    const data = await this.model.createOrder(userId, items);
                    this.items = [];
                    alert(`Commande #${data.orderId} cree (status ${data.status})`);
                    this.renderCart();
                } catch (e) {
                    alert("Erreur creation commande");
                }
            };
        }
    }
}
