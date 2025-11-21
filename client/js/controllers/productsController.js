window.Controllers = window.Controllers || {};

function renderCommentList(container, comments, isAdmin) {
  container.innerHTML = '';
  if (!comments || !comments.length) {
    container.innerHTML = '<div class="muted small">Aucun commentaire</div>';
    return;
  }
  comments.forEach((c) => {
    const div = document.createElement('div');
    div.className = 'comment flex justify-between';
    div.innerHTML = `<span><strong>${c.username || 'anonyme'}</strong>: ${c.content}</span>`;
    if (isAdmin) {
      const del = document.createElement('button');
      del.className = 'comment-delete';
      del.textContent = 'Supprimer';
      del.addEventListener('click', async () => {
        try {
          await Model.deleteComment(c.id);
          loadCommentsForProduct(container.dataset.product, isAdmin);
        } catch (e) {
          alert('Suppression impossible');
        }
      });
      div.appendChild(del);
    }
    container.appendChild(div);
  });
}

async function loadCommentsForProduct(productId, isAdmin) {
  const list = document.querySelector(`.comments-list[data-product="${productId}"]`);
  if (!list) return;
  try {
    const comments = await Model.fetchComments(productId);
    renderCommentList(list, comments, isAdmin);
  } catch (e) {
    list.innerHTML = '<div class="muted small">Erreur de chargement</div>';
  }
}

function renderProducts(products) {
  const list = document.getElementById('productsList');
  if (!list) return;
  list.innerHTML = '';
  const isAuth = Model.isAuthenticated ? Model.isAuthenticated() : false;
  const isAdmin = Model.isAdmin ? Model.isAdmin() : false;
  products.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'card';
    const price = Number(p.price);
    const priceLabel = Number.isFinite(price) ? price.toFixed(2) : '0.00';
    card.innerHTML = `
      <div class="flex justify-between">
        <h3>${p.name}</h3>
        <span class="pill">${p.category || 'N/A'}</span>
      </div>
      <div class="muted">Stock: ${p.stock}</div>
      <p>${p.description || ''}</p>
      <div class="flex justify-between">
        <strong>${priceLabel} EUR</strong>
        <div class="flex">
          ${isAuth ? `<button class="addCart" data-id="${p.id}">Ajouter</button>` : ''}
        </div>
      </div>
      <div class="comments-block">
        <div class="comments-list" data-product="${p.id}"></div>
        ${isAuth
          ? `<form class="comment-form" data-product="${p.id}">
              <textarea name="content" placeholder="Votre commentaire..."></textarea>
              <button type="submit">Publier</button>
            </form>`
          : '<div class="muted small">Connectez-vous pour commenter.</div>'}
      </div>
    `;
    list.appendChild(card);
    loadCommentsForProduct(p.id, isAdmin);
  });

  list.querySelectorAll('.addCart').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = products.find((p) => p.id == btn.dataset.id);
      Model.addToCart(product);
      alert('Ajoute au panier');
    });
  });

  list.querySelectorAll('.comment-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const productId = form.dataset.product;
      const content = form.elements.content.value.trim();
      if (!content) return;
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        await Model.addComment(productId, content);
        form.reset();
        loadCommentsForProduct(productId, isAdmin);
      } catch (err) {
        alert('Erreur lors de lajout du commentaire');
      } finally {
        submit.disabled = false;
      }
    });
  });
}

window.Controllers.products = {
  mount() {
    Model.fetchProducts().then(renderProducts);
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const value = e.target.value;
        Model.fetchProducts(value).then(renderProducts);
      });
    }
  },
};
