/**
 * Modèle client : centralise les appels HTTP à l’API serveur, sans gérer les vues ni l’état local.
 */
export default class ApiModel {
    // Configure l’URL de base de l’API serveur.
    constructor(baseUrl = "http://localhost:3000/api") {
        this.baseUrl = baseUrl;
    }

    // Envoie une requête avec les cookies et retourne le JSON ou une erreur HTTP.
    async request(path, options = {}) {
        const response = await fetch(this.baseUrl + path, {
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            ...options,
        });
        if (!response.ok) {
            throw new Error((await response.text()) || response.statusText);
        }
        return response.json();
    }

    // Récupère l’utilisateur associé à la session serveur.
    me() {
        return this.request("/me");
    }
    // Envoie les identifiants pour ouvrir une session.
    login(username, password) {
        return this.request("/login", { method: "POST", body: JSON.stringify({ username, password }) });
    }
    // Envoie les données nécessaires à la création d’un compte.
    register(username, email, password) {
        return this.request("/register", { method: "POST", body: JSON.stringify({ username, email, password }) });
    }
    // Demande la fermeture de la session serveur.
    logout() {
        return this.request("/logout", { method: "POST" });
    }
    // Récupère les produits avec un filtre de recherche facultatif.
    fetchProducts(search = "") {
        return this.request("/products" + (search ? "?search=" + search : ""));
    }
    // Récupère un produit par son identifiant.
    fetchProductById(id) {
        return this.request("/products/" + id);
    }
    // Récupère les commentaires d’un produit.
    fetchComments(id) {
        return this.request("/products/" + id + "/comments");
    }
    // Envoie un nouveau commentaire pour le produit indiqué.
    addComment(id, content) {
        return this.request("/products/" + id + "/comments", { method: "POST", body: JSON.stringify({ content }) });
    }
    // Envoie une commande et ses articles au serveur.
    createOrder(userId, items) {
        return this.request("/orders", { method: "POST", body: JSON.stringify({ userId, items }) });
    }
    // Récupère les commandes de l’utilisateur indiqué.
    fetchMyOrders(userId) {
        return this.request("/orders?userId=" + userId);
    }
    // Récupère les détails d’une commande par son identifiant.
    fetchOrderDetails(id) {
        return this.request("/orders/" + id);
    }
    // Demande la suppression d’une commande.
    deleteOrder(id) {
        return this.request("/orders/" + id, { method: "DELETE" });
    }
    // Récupère toutes les commandes via l’API d’administration.
    fetchAdminOrders() {
        return this.request("/admin/orders");
    }
    // Récupère les utilisateurs via l’API d’administration.
    fetchAdminUsers() {
        return this.request("/admin/users");
    }
    // Demande la suppression administrative d’un commentaire.
    deleteComment(id) {
        return this.request("/admin/comments/" + id, { method: "DELETE" });
    }
    // Demande la suppression administrative d’une commande.
    deleteAdminOrder(id) {
        return this.request("/admin/orders/" + id, { method: "DELETE" });
    }
    // Demande la suppression administrative d’un utilisateur.
    deleteUser(id) {
        return this.request("/admin/users/" + id, { method: "DELETE" });
    }
}
