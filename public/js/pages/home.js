// ─── Home Page ───────────────────────────────────────────────────────────────
async function renderHome(params, app) {
  const searchParam = new URLSearchParams(window.location.search).get('q') || '';
  const categoryParam = new URLSearchParams(window.location.search).get('category') || 'All';

  app.innerHTML = `
    <div class="hero">
      <div class="container hero-content">
        <h1>Discover Products You'll Love</h1>
        <p>Curated collections of electronics, accessories, and lifestyle essentials — all in one place.</p>
        <div class="hero-cta">
          <button class="btn btn-primary btn-lg" id="shop-now-btn">Shop Now ↓</button>
        </div>
      </div>
    </div>

    <div class="page" style="padding-top: 40px;">
      <div class="container page-fade">
        <div class="filter-bar" id="category-filter"></div>
        <div class="section-header">
          <h2 class="section-title" id="products-title">All Products</h2>
          <span class="results-count" id="results-count"></span>
        </div>
        <div id="products-grid" class="products-grid">
          <div class="spinner"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('shop-now-btn').addEventListener('click', () => {
    document.querySelector('.page').scrollIntoView({ behavior: 'smooth' });
  });

  // Sync header search
  const headerSearch = document.getElementById('header-search-input');
  if (headerSearch) headerSearch.value = searchParam;

  await loadProducts(categoryParam, searchParam);
}

async function loadProducts(activeCategory = 'All', search = '') {
  const grid = document.getElementById('products-grid');
  const filterBar = document.getElementById('category-filter');
  const title = document.getElementById('products-title');
  const count = document.getElementById('results-count');

  try {
    const params = {};
    if (activeCategory && activeCategory !== 'All') params.category = activeCategory;
    if (search) params.search = search;

    const data = await API.getProducts(params);
    const { products, categories } = data;

    // Render category chips
    filterBar.innerHTML = categories.map(cat => `
      <button class="category-chip ${cat === activeCategory ? 'active' : ''}"
        data-category="${cat}">${cat}</button>
    `).join('');

    filterBar.querySelectorAll('.category-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const cat = chip.dataset.category;
        const q = new URLSearchParams(window.location.search).get('q') || '';
        const qs = new URLSearchParams();
        if (cat !== 'All') qs.set('category', cat);
        if (q) qs.set('q', q);
        const newUrl = '/' + (qs.toString() ? '?' + qs.toString() : '');
        history.replaceState(null, '', newUrl);
        loadProducts(cat, q);
      });
    });

    // Update title
    if (search) {
      title.textContent = `Results for "${search}"`;
    } else {
      title.textContent = activeCategory !== 'All' ? activeCategory : 'All Products';
    }
    count.textContent = `${products.length} item${products.length !== 1 ? 's' : ''}`;

    // Render products
    if (products.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-icon">🔍</div>
          <div class="empty-title">No Products Found</div>
          <div class="empty-text">Try adjusting your search or browse a different category.</div>
          <button class="btn btn-outline mt-4" onclick="loadProducts()">Clear filters</button>
        </div>`;
      return;
    }

    grid.innerHTML = products.map(p => `
      <article class="card product-card" data-id="${p.id}" role="button" tabindex="0" aria-label="View ${p.name}">
        <div class="product-card-img">
          <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1495121553079-4c61bcce1894?w=600&q=80'" />
        </div>
        <div class="product-card-body">
          <div class="product-category">${p.category}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-price">$${p.price.toFixed(2)}</div>
          <div class="product-stock ${p.stock === 0 ? 'out' : p.stock <= 5 ? 'low' : ''}">
            ${p.stock === 0 ? '⊘ Out of stock' : p.stock <= 5 ? `⚡ Only ${p.stock} left` : `✓ In stock`}
          </div>
        </div>
        <div class="product-card-footer">
          <button class="add-to-cart-btn" data-id="${p.id}" ${p.stock === 0 ? 'disabled' : ''}>
            🛒 Add to Cart
          </button>
        </div>
      </article>
    `).join('');

    // Card click → product detail
    grid.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (!e.target.closest('.add-to-cart-btn')) {
          Router.navigate(`/product/${card.dataset.id}`);
        }
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.target.closest('.add-to-cart-btn'))
          Router.navigate(`/product/${card.dataset.id}`);
      });
    });

    // Add to cart buttons
    grid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        btn.disabled = true;
        btn.textContent = 'Adding…';
        try {
          await App.addToCart(btn.dataset.id);
          btn.textContent = '✓ Added!';
          setTimeout(() => { btn.textContent = '🛒 Add to Cart'; btn.disabled = false; }, 1500);
        } catch (err) {
          Toast.error(err.message);
          btn.textContent = '🛒 Add to Cart';
          btn.disabled = false;
        }
      });
    });

  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1">Failed to load products: ${err.message}</div>`;
  }
}
