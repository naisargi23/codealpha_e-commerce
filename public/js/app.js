// ─── App State & Main Orchestrator ──────────────────────────────────────────
const App = {
  state: {
    user: null,
    cartCount: 0,
  },

  setUser(user) {
    this.state.user = user;
    this.updateHeaderAuth();
  },

  updateHeaderAuth() {
    const user = this.state.user;
    const guestEl = document.getElementById('auth-guest');
    const userEl = document.getElementById('auth-user');
    const avatarEl = document.getElementById('user-avatar');

    if (user) {
      guestEl.classList.add('hidden');
      userEl.classList.remove('hidden');
      avatarEl.textContent = user.name.charAt(0).toUpperCase();
      avatarEl.title = user.name;
    } else {
      guestEl.classList.remove('hidden');
      userEl.classList.add('hidden');
    }
  },

  updateCartBadge(count) {
    this.state.cartCount = count;
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : count;
      badge.classList.remove('hidden');
      badge.classList.add('bump');
      setTimeout(() => badge.classList.remove('bump'), 300);
    } else {
      badge.classList.add('hidden');
    }
  },

  async addToCart(productId, quantity = 1) {
    const data = await API.addToCart(productId, quantity);
    this.updateCartBadge(data.itemCount);
    Toast.success('Added to cart! 🛒');
    return data;
  },

  async init() {
    // Initialize router
    Router.init();

    // Register routes
    Router.register('/', renderHome);
    Router.register('/product/:id', renderProduct);
    Router.register('/cart', renderCart);
    Router.register('/checkout', renderCheckout);
    Router.register('/orders', renderOrders);
    Router.register('/orders/:id', renderOrderDetail);
    Router.register('/login', renderLogin);
    Router.register('/register', renderRegister);

    // Header: logo
    document.getElementById('logo-link').addEventListener('click', (e) => {
      e.preventDefault();
      Router.navigate('/');
    });

    // Header: search
    const searchInput = document.getElementById('header-search-input');
    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const q = searchInput.value.trim();
        const qs = new URLSearchParams();
        if (q) qs.set('q', q);
        const newUrl = '/' + (qs.toString() ? '?' + qs.toString() : '');
        history.replaceState(null, '', newUrl);

        // Only trigger on home page
        const productsGrid = document.getElementById('products-grid');
        if (productsGrid) {
          const category = new URLSearchParams(window.location.search).get('category') || 'All';
          loadProducts(category, q);
        } else {
          Router.navigate(newUrl);
        }
      }, 350);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = searchInput.value.trim();
        Router.navigate(q ? `/?q=${encodeURIComponent(q)}` : '/');
      }
    });

    // Header: cart
    document.getElementById('cart-btn').addEventListener('click', () => Router.navigate('/cart'));

    // Header: auth buttons (guest)
    document.getElementById('login-nav-btn').addEventListener('click', () => Router.navigate('/login'));
    document.getElementById('register-nav-btn').addEventListener('click', () => Router.navigate('/register'));

    // Header: orders
    document.getElementById('orders-nav-btn').addEventListener('click', () => Router.navigate('/orders'));

    // Header: logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
      try {
        await API.logout();
        App.setUser(null);
        App.updateCartBadge(0);
        Toast.success('Logged out successfully.');
        Router.navigate('/');
      } catch (err) {
        Toast.error('Logout failed: ' + err.message);
      }
    });

    // Load auth state and cart in parallel
    try {
      const [meData, cartData] = await Promise.all([
        API.me().catch(() => ({ user: null })),
        API.getCart().catch(() => ({ itemCount: 0 }))
      ]);
      if (meData.user) this.setUser(meData.user);
      this.updateCartBadge(cartData.itemCount || 0);
    } catch (err) {
      console.warn('Init error:', err);
    }

    // Navigate to current path
    Router.navigate(window.location.pathname + window.location.search, false);
  }
};

// Boot the app
document.addEventListener('DOMContentLoaded', () => App.init());
