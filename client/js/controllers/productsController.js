/**
 * Contrôleur client : gère le catalogue, les commentaires et les interactions avec le panier.
 */
export default class ProductsController {
    // Associe le contrôleur à l’application et au modèle API.
    constructor(app, model) {
        this.app = app;
        this.model = model;
    }

    // Affiche les commentaires et les actions de suppression administrateur.
    renderCommentList(container, comments, isAdmin) {
        container.innerHTML = "";
        if (!comments || !comments.length) {
            container.innerHTML = '<div class="muted small">Aucun commentaire</div>';
            return;
        }
        // Construit l’affichage d’un commentaire et de ses actions.
        comments.forEach((c) => {
            const div = document.createElement("div");
            div.className = "comment flex justify-between";
            div.innerHTML = `<span><strong>${c.username || "anonyme"}</strong>: ${c.content}</span>`;
            if (isAdmin) {
                const del = document.createElement("button");
                del.className = "comment-delete";
                del.textContent = "Supprimer";
                // Supprime le commentaire puis recharge ceux du produit.
                del.addEventListener("click", async () => {
                    try {
                        await this.model.deleteComment(c.id);
                        this.loadCommentsForProduct(container.dataset.product, isAdmin);
                    } catch (e) {
                        alert("Suppression impossible");
                    }
                });
                div.appendChild(del);
            }
            container.appendChild(div);
        });
    }

    // Charge les commentaires d’un produit et actualise leur affichage.
    async loadCommentsForProduct(productId, isAdmin) {
        const list = document.querySelector(`.comments-list[data-product="${productId}"]`);
        if (!list) return;
        try {
            const comments = await this.model.fetchComments(productId);
            this.renderCommentList(list, comments, isAdmin);
        } catch (e) {
            list.innerHTML = '<div class="muted small">Erreur de chargement</div>';
        }
    }

    // Affiche les produits et branche les actions du panier et des commentaires.
    renderProducts(products) {
        const list = document.getElementById("productsList");
        if (!list) return;
        list.innerHTML = "";
        const isAuth = this.app.controllers.auth.isAuthenticated();
        const isAdmin = this.app.controllers.auth.isAdmin();
        // Construit une carte produit et charge ses commentaires.
        products.forEach((p) => {
            const card = document.createElement("div");
            card.className = "card";
            const price = Number(p.price);
            const priceLabel = Number.isFinite(price) ? price.toFixed(2) : "0.00";
            card.innerHTML = `
        <div class="flex justify-between">
          <h3>${p.name}</h3>
          <span class="pill">${p.category || "N/A"}</span>
        </div>
        <div class="muted">Stock: ${p.stock}</div>
        <p>${p.description || ""}</p>
        <div class="flex justify-between">
          <strong>${priceLabel} EUR</strong>
          <div class="flex">
            ${isAuth ? `<button class="addCart" data-id="${p.id}">Ajouter</button>` : ""}
          </div>
        </div>
        <div class="comments-block">
          <div class="comments-list" data-product="${p.id}"></div>
          ${
              isAuth
                  ? `<form class="comment-form" data-product="${p.id}">
                <textarea name="content" placeholder="Votre commentaire..."></textarea>
                <button type="submit">Publier</button>
              </form>`
                  : '<div class="muted small">Connectez-vous pour commenter.</div>'
          }
        </div>
      `;
            list.appendChild(card);
            this.loadCommentsForProduct(p.id, isAdmin);
        });

        // Branche chaque bouton d’ajout au panier.
        list.querySelectorAll(".addCart").forEach((btn) => {
            // Ajoute le produit sélectionné au panier et confirme l’action.
            btn.addEventListener("click", () => {
                // Retrouve le produit correspondant au bouton sélectionné.
                const product = products.find((p) => p.id == btn.dataset.id);
                this.app.controllers.cart.add(product);
                alert("Ajoute au panier");
            });
        });

        // Branche chaque formulaire de commentaire.
        list.querySelectorAll(".comment-form").forEach((form) => {
            // Publie le commentaire puis actualise la liste du produit.
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const productId = form.dataset.product;
                const content = form.elements.content.value.trim();
                if (!content) return;
                const submit = form.querySelector('button[type="submit"]');
                submit.disabled = true;
                try {
                    await this.model.addComment(productId, content);
                    form.reset();
                    this.loadCommentsForProduct(productId, isAdmin);
                } catch (err) {
                    alert("Erreur lors de lajout du commentaire");
                } finally {
                    submit.disabled = false;
                }
            });
        });
    }

    // Charge le catalogue et branche la recherche de produits.
    mount() {
        // Affiche les produits reçus lors du chargement initial.
        this.model.fetchProducts().then((data) => this.renderProducts(data));
        const searchInput = document.getElementById("searchInput");
        if (searchInput) {
            // Relance la recherche lorsque le texte saisi change.
            searchInput.addEventListener("input", (e) => {
                const value = e.target.value;
                // Affiche les produits retournés par la recherche.
                this.model.fetchProducts(value).then((data) => this.renderProducts(data));
            });
        }
    }
}
