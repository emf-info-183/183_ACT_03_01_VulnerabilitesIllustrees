window.Controllers = window.Controllers || {};

function renderCart() {
  const list = document.getElementById('cartList');
  if (!list) return;
  list.innerHTML = '';
  if (!AppState.cart.length) {
    list.innerHTML = '<div class="muted">Panier vide</div>';
    return;
  }
  AppState.cart.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'flex justify-between';
    const price = Number(item.price);
    const priceLabel = Number.isFinite(price) ? price.toFixed(2) : '0.00';
    row.innerHTML = `
      <div>${item.name} x ${item.quantity}</div>
      <div class="flex">
        <span>${priceLabel} EUR</span>
        <button class="remove" data-id="${item.id}">Supprimer</button>
      </div>
    `;
    list.appendChild(row);
  });
  list.querySelectorAll('.remove').forEach((btn) => {
    btn.addEventListener('click', () => {
      Model.removeFromCart(parseInt(btn.dataset.id, 10));
      renderCart();
    });
  });
}

window.Controllers.cart = {
  mount() {
    renderCart();
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
      checkoutBtn.onclick = async () => {
        if (!AppState.cart.length) return alert('Panier vide');
        const userId = AppState.user && AppState.user.id
          ? AppState.user.id
          : window.prompt('userId pour la commande ?');
        if (!userId) return;
        try {
          const data = await Model.createOrder(userId);
          alert(`Commande #${data.orderId} cree (status ${data.status})`);
          renderCart();
        } catch (e) {
          alert('Erreur creation commande');
        }
      };
    }
  },
};
