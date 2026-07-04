// ─── Cart Page ───────────────────────────────────────────────────────────────
async function renderCart(params, app) {
  app.innerHTML = `<div class="page"><div class="container"><div class="spinner"></div></div></div>`;
  try {
    const { cart } = await API.getCart();
    const items = Object.values(cart || {});

    if (items.length === 0) {
      app.innerHTML = `
        <div class="page"><div class="container page-fade">
          <h1 class="mb-4">Shopping Cart</h1>
          <div class="empty-state">
            <div class="empty-icon">🛒</div>
            <div class="empty-title">Your cart is empty</div>
            <div class="empty-text">Browse our collection and add items you love!</div>
            <button class="btn btn-primary mt-4" onclick="Router.navigate('/')">Start Shopping</button>
          </div>
        </div></div>`;
      return;
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal >= 50 ? 0 : 5.99;
    const total = subtotal + shipping;

    app.innerHTML = `
      <div class="page">
        <div class="container page-fade">
          <h1 class="mb-4">Shopping Cart <span style="font-size:1rem;color:var(--text-muted);font-weight:400">(${items.length} item${items.length !== 1 ? 's' : ''})</span></h1>
          <div class="cart-layout">
            <div>
              <div class="cart-items" id="cart-items">
                ${items.map(item => renderCartItem(item)).join('')}
              </div>
              <div class="mt-4">
                <a href="/" data-link class="btn btn-ghost btn-sm">← Continue Shopping</a>
              </div>
            </div>
            <div>
              <div class="order-summary" id="cart-summary">
                <h3>Order Summary</h3>
                <div class="summary-row">
                  <span>Subtotal (${items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                  <span>Shipping</span>
                  <span>${shipping === 0 ? '<span style="color:var(--success)">Free</span>' : '$' + shipping.toFixed(2)}</span>
                </div>
                ${shipping > 0 ? `<p class="text-sm text-muted" style="margin-bottom:12px">Free shipping on orders over $50</p>` : ''}
                <div class="summary-row total">
                  <span>Total</span>
                  <span>$${total.toFixed(2)}</span>
                </div>
                <button class="btn btn-primary btn-full" id="checkout-btn" style="margin-top:16px">
                  Proceed to Checkout →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire up checkout button
    document.getElementById('checkout-btn').addEventListener('click', () => {
      if (App.state.user) {
        Router.navigate('/checkout');
      } else {
        Toast.warning('Please log in to proceed to checkout.');
        Router.navigate('/login');
      }
    });

    // Wire up item controls
    attachCartControls();
  } catch (err) {
    app.innerHTML = `<div class="page"><div class="container"><div class="alert alert-error">Error loading cart: ${err.message}</div></div></div>`;
  }
}

function renderCartItem(item) {
  return `
    <div class="cart-item" data-id="${item.productId}">
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}"
          onerror="this.src='https://images.unsplash.com/photo-1495121553079-4c61bcce1894?w=600&q=80'" />
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-cat">${item.category}</div>
      </div>
      <div class="qty-control">
        <button class="qty-btn cart-qty-dec" data-id="${item.productId}" aria-label="Decrease">−</button>
        <span class="qty-val">${item.quantity}</span>
        <button class="qty-btn cart-qty-inc" data-id="${item.productId}" data-stock="${item.stock}" aria-label="Increase">+</button>
      </div>
      <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      <button class="remove-btn" data-id="${item.productId}" title="Remove item" aria-label="Remove ${item.name}">🗑️</button>
    </div>
  `;
}

function attachCartControls() {
  document.querySelectorAll('.cart-qty-dec').forEach(btn => {
    btn.addEventListener('click', () => handleQtyChange(btn.dataset.id, -1));
  });
  document.querySelectorAll('.cart-qty-inc').forEach(btn => {
    btn.addEventListener('click', () => handleQtyChange(btn.dataset.id, 1, parseInt(btn.dataset.stock)));
  });
  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => handleRemove(btn.dataset.id));
  });
}

async function handleQtyChange(productId, delta, stock) {
  const cartItem = document.querySelector(`.cart-item[data-id="${productId}"]`);
  const qtyEl = cartItem.querySelector('.qty-val');
  const current = parseInt(qtyEl.textContent);
  const newQty = current + delta;

  if (newQty < 1) return handleRemove(productId);
  if (stock && newQty > stock) { Toast.warning(`Only ${stock} in stock`); return; }

  try {
    const data = await API.updateCart(productId, newQty);
    App.updateCartBadge(data.itemCount);
    renderCart({}, document.getElementById('app'));
  } catch (err) { Toast.error(err.message); }
}

async function handleRemove(productId) {
  try {
    const data = await API.removeFromCart(productId);
    App.updateCartBadge(data.itemCount);
    renderCart({}, document.getElementById('app'));
    Toast.success('Item removed from cart.');
  } catch (err) { Toast.error(err.message); }
}
