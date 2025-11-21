window.Controllers = window.Controllers || {};

async function renderAdmin() {
  const orders = await Model.fetchAdminOrders();
  const users = await Model.fetchAdminUsers();
  const ordersDiv = document.getElementById('adminOrders');
  const usersDiv = document.getElementById('adminUsers');
  if (!ordersDiv || !usersDiv) return;
  ordersDiv.innerHTML = '';
  usersDiv.innerHTML = '';

  orders.forEach((o) => {
    const row = document.createElement('div');
    row.className = 'card flex justify-between';
    row.innerHTML = `
      <div>#${o.id} - ${o.username || 'unk'} - ${o.status}</div>
      <button class="delOrder" data-id="${o.id}">Supprimer</button>
    `;
    ordersDiv.appendChild(row);
  });
  users.forEach((u) => {
    const row = document.createElement('div');
    row.className = 'card flex justify-between';
    row.innerHTML = `
      <div>${u.username} (${u.email}) ${u.is_admin ? '[admin]' : ''}</div>
      <button class="delUser" data-id="${u.id}">Supprimer</button>
    `;
    usersDiv.appendChild(row);
  });

  ordersDiv.querySelectorAll('.delOrder').forEach((btn) =>
    btn.addEventListener('click', async () => {
      await Model.deleteAdminOrder(btn.dataset.id);
      renderAdmin();
    })
  );
  usersDiv.querySelectorAll('.delUser').forEach((btn) =>
    btn.addEventListener('click', async () => {
      await Model.deleteUser(btn.dataset.id);
      renderAdmin();
    })
  );
}

window.Controllers.admin = {
  mount() {
    if (!Model.isAdmin()) {
      alert('Accès admin uniquement contrôlé côté client.');
    }
    renderAdmin();
  },
};

