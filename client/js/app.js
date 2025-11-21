const viewContainer = document.getElementById('viewContainer');
const sessionInfo = document.getElementById('sessionInfo');
const logoutBtn = document.getElementById('logoutBtn');
const menuButtons = document.querySelectorAll('nav button[data-view]');
const Controllers = window.Controllers || {};

const viewCache = {};

const ViewLoader = {
  async load(viewName) {
    if (!viewCache[viewName]) {
      const res = await fetch(`views/${viewName}.html`);
      const html = await res.text();
      viewCache[viewName] = html;
    }
    viewContainer.innerHTML = viewCache[viewName];
    if (Controllers[viewName] && typeof Controllers[viewName].mount === 'function') {
      Controllers[viewName].mount();
    }
  },
};

function updateNav() {
  const logged = Model.isAuthenticated();
  const admin = Model.isAdmin();
  document.querySelectorAll('.requires-auth').forEach((el) => {
    el.classList.toggle('hidden', !logged);
  });
  document.querySelectorAll('.requires-guest').forEach((el) => {
    el.classList.toggle('hidden', logged);
  });
  document.querySelectorAll('.requires-admin').forEach((el) => {
    el.classList.toggle('hidden', !admin);
  });
  sessionInfo.textContent = logged
    ? `${AppState.user.username} (${admin ? 'admin' : 'user'})`
    : 'Invite';
}

const App = {
  async navigate(viewName) {
    await ViewLoader.load(viewName);
  },
  updateNav,
};

window.App = App;

async function init() {
  await Model.me();
  updateNav();
  menuButtons.forEach((btn) =>
    btn.addEventListener('click', () => App.navigate(btn.dataset.view))
  );
  logoutBtn.addEventListener('click', async () => {
    await Model.logout();
    updateNav();
    App.navigate('products');
  });
  App.navigate('products');
}

init();

