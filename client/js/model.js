const apiBase = "http://localhost:3000/api";

const state = {
    user: null,
    products: [],
    cart: [],
    orders: [],
    adminOrders: [],
    adminUsers: [],
};

async function apiJson(path, options = {}) {
    const res = await fetch(`${apiBase}${path}`, {
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        ...options,
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || res.statusText);
    }
    return res.json();
}

const Model = {
    async me() {
        try {
            const data = await apiJson("/me");
            state.user = data.user;
        } catch (e) {
            state.user = null;
        }
        return state.user;
    },
    async login(username, password) {
        const data = await apiJson("/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        });
        state.user = data.user;
        return state.user;
    },
    async register(username, email, password) {
        return apiJson("/register", {
            method: "POST",
            body: JSON.stringify({ username, email, password }),
        });
    },
    async logout() {
        await apiJson("/logout", { method: "POST" });
        state.user = null;
    },
    async fetchProducts(search = "") {
        const query = search ? `?search=${search}` : "";
        state.products = await apiJson(`/products${query}`);
        return state.products;
    },
    async fetchProductById(id) {
        return apiJson(`/products/${id}`);
    },
    async fetchComments(productId) {
        return apiJson(`/products/${productId}/comments`);
    },
    async addComment(productId, content) {
        return apiJson(`/products/${productId}/comments`, {
            method: "POST",
            body: JSON.stringify({ content }),
        });
    },
    addToCart(product) {
        const existing = state.cart.find((c) => c.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            state.cart.push({ ...product, quantity: 1 });
        }
    },
    removeFromCart(productId) {
        state.cart = state.cart.filter((c) => c.id !== productId);
    },
    async createOrder(userId) {
        const items = state.cart.map((c) => ({
            product_id: c.id,
            quantity: c.quantity,
            price: c.price,
        }));
        const effectiveUserId = userId || (state.user && state.user.id);
        const data = await apiJson("/orders", {
            method: "POST",
            body: JSON.stringify({ userId: effectiveUserId, items }),
        });
        state.cart = [];
        return data;
    },
    async fetchMyOrders(userId) {
        const effectiveUserId = userId || (state.user && state.user.id);
        state.orders = await apiJson(`/orders?userId=${effectiveUserId}`);
        return state.orders;
    },
    // IDOR: récupère n'importe quelle commande par ID
    async fetchOrderDetails(id) {
        return apiJson(`/orders/${id}`);
    },
    async deleteOrder(id) {
        return apiJson(`/orders/${id}`, { method: "DELETE" });
    },
    async fetchAdminOrders() {
        state.adminOrders = await apiJson("/admin/orders");
        return state.adminOrders;
    },
    async fetchAdminUsers() {
        state.adminUsers = await apiJson("/admin/users");
        return state.adminUsers;
    },
    async deleteComment(id) {
        return apiJson(`/admin/comments/${id}`, { method: "DELETE" });
    },
    async deleteAdminOrder(id) {
        return apiJson(`/admin/orders/${id}`, { method: "DELETE" });
    },
    async deleteUser(id) {
        return apiJson(`/admin/users/${id}`, { method: "DELETE" });
    },
    isAuthenticated() {
        return !!state.user;
    },
    isAdmin() {
        return state.user && state.user.is_admin;
    },
};

window.Model = Model;
window.AppState = state;
