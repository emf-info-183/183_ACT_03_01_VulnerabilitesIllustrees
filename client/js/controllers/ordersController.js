window.Controllers = window.Controllers || {};

async function renderOrders() {
  const userInput = document.getElementById('ordersUserId');
  const userId = userInput && userInput.value ? userInput.value : (AppState.user && AppState.user.id);
  if (!userId) {
    alert('Indique un userId pour lister les commandes');
    return;
  }
  const orders = await Model.fetchMyOrders(userId);
  const list = document.getElementById('ordersList');
  if (!list) return;
  list.innerHTML = '';
  orders.forEach((o) => {
    const card = document.createElement('div');
    card.className = 'card flex justify-between';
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
  list.querySelectorAll('.delete').forEach((btn) =>
    btn.addEventListener('click', async () => {
      await Model.deleteOrder(btn.dataset.id);
      renderOrders();
    })
  );
}

async function renderOrderDetails(id) {
  const panel = document.getElementById('orderDetails');
  const pre = document.getElementById('orderDetailsContent');
  if (!panel || !pre) return;
  try {
    const data = await Model.fetchOrderDetails(id);
    pre.textContent = JSON.stringify(data, null, 2);
    panel.classList.remove('hidden');
  } catch (e) {
    alert('Non trouvé ou erreur');
  }
}

window.Controllers.orders = {
  mount() {
    const userInput = document.getElementById('ordersUserId');
    if (userInput && AppState.user && AppState.user.id) {
      userInput.value = AppState.user.id;
    }
    renderOrders();
    const reloadBtn = document.getElementById('reloadOrders');
    if (reloadBtn) {
      reloadBtn.onclick = () => renderOrders();
    }
    const inspectBtn = document.getElementById('inspectOrderBtn');
    const closeBtn = document.getElementById('closeDetails');
    if (inspectBtn) {
      inspectBtn.onclick = () => {
        const input = document.getElementById('orderInspectId');
        const id = input && input.value;
        if (id) renderOrderDetails(id);
      };
    }
    if (closeBtn) {
      closeBtn.onclick = () => {
        document.getElementById('orderDetails').classList.add('hidden');
      };
    }
  },
};
