window.Controllers = window.Controllers || {};

window.Controllers.auth = {
  mount() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    if (!loginForm || !registerForm) return;

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const { username, password } = e.target;
      try {
        await Model.login(username.value, password.value);
        await Model.me();
        App.updateNav();
        App.navigate('products');
      } catch (err) {
        alert('Login failed');
      }
    });

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const { username, email, password } = e.target;
      await Model.register(username.value, email.value, password.value);
      alert('Compte créé. Connecte-toi.');
      e.target.reset();
    });
  },
};

