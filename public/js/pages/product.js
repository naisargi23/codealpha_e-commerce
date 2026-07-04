// ─── Product Detail Page ─────────────────────────────────────────────────────
async function renderProduct({ id }, app) {
  app.innerHTML = `<div class="page"><div class="container"><div class="spinner"></div></div></div>`;
  try {
    const { product: p } = await API.getProduct(id);

    let stockBadge, stockClass;
    if (p.stock === 0) {
      stockBadge = '⊘ Out of Stock'; stockClass = 'out-of-stock';
    } else if (p.stock <= 5) {
      stockBadge = `⚡ Low Stock (${p.stock} left)`; stockClass = 'low-stock';
    } else {
      stockBadge = `✓ In Stock (${p.stock} available)`; stockClass = 'in-stock';
    }

    app.innerHTML = `
      <div class="page">
        <div class="container page-fade">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/" data-link>Home</a>
            <span class="breadcrumb-sep">›</span>
            <a href="/?category=${encodeURIComponent(p.category)}" data-link>${p.category}</a>
            <span class="breadcrumb-sep">›</span>
            <span>${p.name}</span>
          </nav>

          <div class="product-detail">
            <div class="product-detail-img">
              <img src="${p.image}" alt="${p.name}"
                onerror="this.src='https://images.unsplash.com/photo-1495121553079-4c61bcce1894?w=600&q=80'" />
            </div>

            <div class="product-detail-info">
              <div class="product-detail-category">${p.category}</div>
              <h1 class="product-detail-title">${p.name}</h1>
              <div class="product-detail-price">$${p.price.toFixed(2)}</div>

              <p class="product-detail-desc">${p.description}</p>

              <div class="product-detail-meta">
                <div class="meta-row">
                  <span class="meta-label">Status</span>
                  <span class="stock-badge ${stockClass}">${stockBadge}</span>
                </div>
                <div class="meta-row">
                  <span class="meta-label">Category</span>
                  <span>${p.category}</span>
                </div>
              </div>

              ${p.stock > 0 ? `
              <div class="qty-row">
                <span class="meta-label">Quantity</span>
                <div class="qty-large">
                  <button class="qty-btn" id="qty-dec" aria-label="Decrease">−</button>
                  <span class="qty-val" id="qty-val">1</span>
                  <button class="qty-btn" id="qty-inc" aria-label="Increase">+</button>
                </div>
              </div>

              <div class="flex gap-4">
                <button class="btn btn-primary btn-lg" id="detail-add-cart" style="flex:1">
                  🛒 Add to Cart
                </button>
              </div>
              ` : `
              <button class="btn btn-ghost btn-lg" disabled style="width:100%">
                Out of Stock
              </button>
              `}

              <div id="detail-alert"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    if (p.stock > 0) {
      let qty = 1;
      const qtyVal = document.getElementById('qty-val');
      const decBtn = document.getElementById('qty-dec');
      const incBtn = document.getElementById('qty-inc');
      const addBtn = document.getElementById('detail-add-cart');
      const alertEl = document.getElementById('detail-alert');

      decBtn.addEventListener('click', () => { if (qty > 1) { qty--; qtyVal.textContent = qty; } });
      incBtn.addEventListener('click', () => {
        if (qty < p.stock) { qty++; qtyVal.textContent = qty; }
        else Toast.warning(`Only ${p.stock} available`);
      });

      addBtn.addEventListener('click', async () => {
        addBtn.disabled = true;
        addBtn.textContent = 'Adding…';
        alertEl.innerHTML = '';
        try {
          await App.addToCart(p.id, qty);
          addBtn.textContent = '✓ Added to Cart!';
          setTimeout(() => { addBtn.textContent = '🛒 Add to Cart'; addBtn.disabled = false; }, 2000);
        } catch (err) {
          alertEl.innerHTML = `<div class="alert alert-error mt-4">⚠️ ${err.message}</div>`;
          addBtn.textContent = '🛒 Add to Cart';
          addBtn.disabled = false;
        }
      });
    }
  } catch (err) {
    app.innerHTML = `
      <div class="page"><div class="container">
        <div class="empty-state">
          <div class="empty-icon">😕</div>
          <div class="empty-title">Product Not Found</div>
          <div class="empty-text">${err.message}</div>
          <button class="btn btn-primary mt-4" onclick="Router.navigate('/')">Back to Shop</button>
        </div>
      </div></div>`;
  }
}
