// ─── Checkout Page ───────────────────────────────────────────────────────────
async function renderCheckout(params, app) {
  if (!App.state.user) {
    Toast.warning('Please log in to checkout.');
    Router.navigate('/login');
    return;
  }

  app.innerHTML = `<div class="page"><div class="container"><div class="spinner"></div></div></div>`;
  try {
    const { cart } = await API.getCart();
    const items = Object.values(cart || {});

    if (items.length === 0) {
      app.innerHTML = `<div class="page"><div class="container">
        <div class="empty-state">
          <div class="empty-icon">🛒</div>
          <div class="empty-title">Your cart is empty</div>
          <button class="btn btn-primary mt-4" onclick="Router.navigate('/')">Shop Now</button>
        </div>
      </div></div>`;
      return;
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal >= 50 ? 0 : 5.99;
    const total = subtotal + shipping;
    const user = App.state.user;

    app.innerHTML = `
      <div class="page">
        <div class="container page-fade">
          <nav class="breadcrumb">
            <a href="/" data-link>Home</a>
            <span class="breadcrumb-sep">›</span>
            <a href="/cart" data-link>Cart</a>
            <span class="breadcrumb-sep">›</span>
            <span>Checkout</span>
          </nav>

          <h1 class="mb-4">Checkout</h1>

          <div class="checkout-layout">
            <div class="checkout-form-card">
              <div class="checkout-section-title">📦 Shipping Information</div>
              <div id="checkout-alert"></div>

              <form id="checkout-form" novalidate>
                <div class="form-group">
                  <label class="form-label" for="co-name">Full Name</label>
                  <input id="co-name" class="form-control" type="text" placeholder="John Doe"
                    value="${user.name}" required autocomplete="name" />
                  <div class="form-error hidden" id="err-name"></div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="co-address">Street Address</label>
                  <input id="co-address" class="form-control" type="text" placeholder="123 Main Street"
                    required autocomplete="street-address" />
                  <div class="form-error hidden" id="err-address"></div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label" for="co-city">City</label>
                    <input id="co-city" class="form-control" type="text" placeholder="New York"
                      required autocomplete="address-level2" />
                    <div class="form-error hidden" id="err-city"></div>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="co-zip">ZIP Code</label>
                    <input id="co-zip" class="form-control" type="text" placeholder="10001"
                      required autocomplete="postal-code" maxlength="10" />
                    <div class="form-error hidden" id="err-zip"></div>
                  </div>
                </div>

                <button type="submit" class="btn btn-primary btn-full btn-lg" id="place-order-btn">
                  Place Order — $${total.toFixed(2)}
                </button>
              </form>
            </div>

            <div>
              <div class="order-summary">
                <h3>Order Summary</h3>
                ${items.map(item => `
                  <div class="summary-row" style="align-items:center;gap:8px">
                    <img src="${item.image}" style="width:36px;height:36px;border-radius:6px;object-fit:cover;flex-shrink:0"
                      onerror="this.src='https://images.unsplash.com/photo-1495121553079-4c61bcce1894?w=60&q=60'" />
                    <span style="flex:1;font-size:0.85rem">${item.name} × ${item.quantity}</span>
                    <span style="font-weight:600">$${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                `).join('')}
                <hr class="divider" />
                <div class="summary-row">
                  <span>Subtotal</span>
                  <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                  <span>Shipping</span>
                  <span>${shipping === 0 ? '<span style="color:var(--success)">Free</span>' : '$' + shipping.toFixed(2)}</span>
                </div>
                <div class="summary-row total">
                  <span>Total</span>
                  <span>$${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Form handling
    const form = document.getElementById('checkout-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('co-name').value.trim();
      const address = document.getElementById('co-address').value.trim();
      const city = document.getElementById('co-city').value.trim();
      const zip = document.getElementById('co-zip').value.trim();

      let valid = true;
      const setError = (id, msg) => {
        const el = document.getElementById(id);
        const inp = document.getElementById(id.replace('err-', 'co-'));
        el.textContent = msg; el.classList.toggle('hidden', !msg);
        inp.classList.toggle('error', !!msg);
        if (msg) valid = false;
      };

      setError('err-name', name ? '' : 'Full name is required.');
      setError('err-address', address ? '' : 'Street address is required.');
      setError('err-city', city ? '' : 'City is required.');
      setError('err-zip', zip ? '' : 'ZIP code is required.');

      if (!valid) return;

      const btn = document.getElementById('place-order-btn');
      btn.disabled = true; btn.textContent = 'Placing Order…';

      try {
        const { order } = await API.createOrder({ name, address, city, zip });
        App.updateCartBadge(0);
        Router.navigate(`/orders/${order.id}`);
        Toast.success('🎉 Order placed successfully!');
      } catch (err) {
        document.getElementById('checkout-alert').innerHTML = `<div class="alert alert-error">⚠️ ${err.message}</div>`;
        btn.disabled = false; btn.textContent = `Place Order — $${total.toFixed(2)}`;
      }
    });
  } catch (err) {
    app.innerHTML = `<div class="page"><div class="container"><div class="alert alert-error">Error loading checkout: ${err.message}</div></div></div>`;
  }
}
