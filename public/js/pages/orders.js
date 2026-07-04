// ─── Orders Page & Order Detail ──────────────────────────────────────────────
async function renderOrders(params, app) {
  if (!App.state.user) {
    Toast.warning('Please log in to view your orders.');
    Router.navigate('/login');
    return;
  }

  app.innerHTML = `<div class="page"><div class="container"><div class="spinner"></div></div></div>`;
  try {
    const { orders } = await API.getOrders();

    if (orders.length === 0) {
      app.innerHTML = `
        <div class="page"><div class="container page-fade">
          <h1 class="mb-4">My Orders</h1>
          <div class="empty-state">
            <div class="empty-icon">📦</div>
            <div class="empty-title">No Orders Yet</div>
            <div class="empty-text">You haven't placed any orders. Start shopping to see your orders here!</div>
            <button class="btn btn-primary mt-4" onclick="Router.navigate('/')">Shop Now</button>
          </div>
        </div></div>`;
      return;
    }

    app.innerHTML = `
      <div class="page">
        <div class="container page-fade">
          <h1 class="mb-4">My Orders</h1>
          <div class="orders-list">
            ${orders.map(order => renderOrderCard(order)).join('')}
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    app.innerHTML = `<div class="page"><div class="container"><div class="alert alert-error">Error loading orders: ${err.message}</div></div></div>`;
  }
}

async function renderOrderDetail({ id }, app) {
  if (!App.state.user) {
    Router.navigate('/login');
    return;
  }
  app.innerHTML = `<div class="page"><div class="container"><div class="spinner"></div></div></div>`;
  try {
    const { order } = await API.getOrder(id);
    const orderTotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = orderTotal >= 50 ? 0 : 5.99;

    app.innerHTML = `
      <div class="page">
        <div class="container page-fade">
          <nav class="breadcrumb">
            <a href="/" data-link>Home</a>
            <span class="breadcrumb-sep">›</span>
            <a href="/orders" data-link>Orders</a>
            <span class="breadcrumb-sep">›</span>
            <span>#${order.id.slice(0, 8).toUpperCase()}</span>
          </nav>

          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:28px">
            <h1>Order Details</h1>
            <span class="order-status ${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
          </div>

          <div style="display:grid;grid-template-columns:1fr 340px;gap:24px;align-items:start" class="cart-layout">
            <div>
              <div class="card" style="padding:28px;margin-bottom:20px">
                <h3 style="margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid var(--border)">Items Ordered</h3>
                <div class="order-items-list">
                  ${order.items.map(item => `
                    <div class="order-item">
                      <div class="order-item-img">
                        <img src="${item.image}" alt="${item.name}"
                          onerror="this.src='https://images.unsplash.com/photo-1495121553079-4c61bcce1894?w=60&q=60'" />
                      </div>
                      <div class="order-item-info">
                        <div class="order-item-name">${item.name}</div>
                        <div class="order-item-qty">Qty: ${item.quantity} × $${item.price.toFixed(2)}</div>
                      </div>
                      <div class="order-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="card" style="padding:28px">
                <h3 style="margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border)">📍 Shipping Address</h3>
                <p style="color:var(--text-muted);line-height:1.8">
                  <strong style="color:var(--text)">${order.shipping.name}</strong><br>
                  ${order.shipping.address}<br>
                  ${order.shipping.city}, ${order.shipping.zip}
                </p>
              </div>
            </div>

            <div class="order-summary">
              <h3>Order Summary</h3>
              <div class="summary-row">
                <span>Order ID</span>
                <span style="font-family:monospace;font-size:0.8rem">#${order.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div class="summary-row">
                <span>Date</span>
                <span>${new Date(order.createdAt).toLocaleDateString('en-US', { year:'numeric',month:'long',day:'numeric' })}</span>
              </div>
              <div class="summary-row">
                <span>Status</span>
                <span class="order-status ${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
              </div>
              <hr class="divider" />
              <div class="summary-row">
                <span>Subtotal</span>
                <span>$${orderTotal.toFixed(2)}</span>
              </div>
              <div class="summary-row">
                <span>Shipping</span>
                <span>${shipping === 0 ? '<span style="color:var(--success)">Free</span>' : '$' + shipping.toFixed(2)}</span>
              </div>
              <div class="summary-row total">
                <span>Total Paid</span>
                <span>$${order.total.toFixed(2)}</span>
              </div>
              <hr class="divider" />
              <button class="btn btn-outline btn-full" onclick="Router.navigate('/orders')">← Back to Orders</button>
              <button class="btn btn-primary btn-full" style="margin-top:10px" onclick="Router.navigate('/')">Continue Shopping</button>
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    app.innerHTML = `<div class="page"><div class="container"><div class="alert alert-error">Error loading order: ${err.message}</div></div></div>`;
  }
}

function renderOrderCard(order) {
  const date = new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  return `
    <div class="order-card">
      <div class="order-card-header">
        <div>
          <div class="order-id">Order #${order.id.slice(0,8).toUpperCase()}</div>
          <div class="order-date">${date}</div>
        </div>
        <span class="order-status ${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
      </div>
      <div class="order-card-body">
        <div class="order-items-list">
          ${order.items.slice(0, 3).map(item => `
            <div class="order-item">
              <div class="order-item-img">
                <img src="${item.image}" alt="${item.name}"
                  onerror="this.src='https://images.unsplash.com/photo-1495121553079-4c61bcce1894?w=60&q=60'" />
              </div>
              <div class="order-item-info">
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-qty">Qty: ${item.quantity}</div>
              </div>
              <div class="order-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
            </div>
          `).join('')}
          ${order.items.length > 3 ? `<p class="text-sm text-muted">+${order.items.length - 3} more item(s)</p>` : ''}
        </div>
        <div class="shipping-info">
          📍 ${order.shipping.name} · ${order.shipping.address}, ${order.shipping.city} ${order.shipping.zip}
        </div>
      </div>
      <div class="order-card-footer">
        <div>
          <div class="order-total-label">Order Total</div>
          <div class="order-total-val">$${order.total.toFixed(2)}</div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="Router.navigate('/orders/${order.id}')">View Details</button>
      </div>
    </div>
  `;
}
