// ─── Auth Pages (Login / Register) ──────────────────────────────────────────
function renderLogin(params, app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo" style="justify-content:center;font-size:1.6rem">
            <div class="logo-icon">🛍️</div>
            ShopWave
          </div>
        </div>
        <h1 class="auth-title text-center">Welcome back</h1>
        <p class="auth-subtitle text-center">Sign in to your account to continue</p>

        <div id="login-alert" style="margin-top:16px"></div>

        <form id="login-form" style="margin-top:24px" novalidate>
          <div class="form-group">
            <label class="form-label" for="login-email">Email Address</label>
            <input id="login-email" class="form-control" type="email" placeholder="you@example.com"
              required autocomplete="email" />
            <div class="form-error hidden" id="err-login-email"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="login-password">Password</label>
            <input id="login-password" class="form-control" type="password" placeholder="••••••••"
              required autocomplete="current-password" />
            <div class="form-error hidden" id="err-login-password"></div>
          </div>
          <button type="submit" class="btn btn-primary btn-full" id="login-submit-btn">
            Sign In
          </button>
        </form>

        <div class="auth-footer">
          Don't have an account? <a href="/register" data-link>Create one</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const alert = document.getElementById('login-alert');
    const btn = document.getElementById('login-submit-btn');

    let valid = true;
    const setErr = (id, msg) => {
      const el = document.getElementById(id);
      const inp = document.getElementById(id.replace('err-', ''));
      el.textContent = msg; el.classList.toggle('hidden', !msg);
      inp.classList.toggle('error', !!msg);
      if (msg) valid = false;
    };

    setErr('err-login-email', email ? '' : 'Email is required.');
    setErr('err-login-password', password ? '' : 'Password is required.');
    if (!valid) return;

    btn.disabled = true; btn.textContent = 'Signing in…';
    alert.innerHTML = '';

    try {
      const { user } = await API.login({ email, password });
      App.setUser(user);
      Toast.success(`Welcome back, ${user.name}! 👋`);
      Router.navigate('/');
    } catch (err) {
      alert.innerHTML = `<div class="alert alert-error">⚠️ ${err.message}</div>`;
      btn.disabled = false; btn.textContent = 'Sign In';
    }
  });
}

function renderRegister(params, app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo" style="justify-content:center;font-size:1.6rem">
            <div class="logo-icon">🛍️</div>
            ShopWave
          </div>
        </div>
        <h1 class="auth-title text-center">Create an account</h1>
        <p class="auth-subtitle text-center">Join ShopWave and start shopping today</p>

        <div id="register-alert" style="margin-top:16px"></div>

        <form id="register-form" style="margin-top:24px" novalidate>
          <div class="form-group">
            <label class="form-label" for="reg-name">Full Name</label>
            <input id="reg-name" class="form-control" type="text" placeholder="John Doe"
              required autocomplete="name" />
            <div class="form-error hidden" id="err-reg-name"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-email">Email Address</label>
            <input id="reg-email" class="form-control" type="email" placeholder="you@example.com"
              required autocomplete="email" />
            <div class="form-error hidden" id="err-reg-email"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-password">Password</label>
            <input id="reg-password" class="form-control" type="password" placeholder="Min. 6 characters"
              required autocomplete="new-password" minlength="6" />
            <div class="form-error hidden" id="err-reg-password"></div>
          </div>
          <button type="submit" class="btn btn-primary btn-full" id="register-submit-btn">
            Create Account
          </button>
        </form>

        <div class="auth-footer">
          Already have an account? <a href="/login" data-link>Sign in</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const alert = document.getElementById('register-alert');
    const btn = document.getElementById('register-submit-btn');

    let valid = true;
    const setErr = (id, msg) => {
      const el = document.getElementById(id);
      const inp = document.getElementById(id.replace('err-', ''));
      el.textContent = msg; el.classList.toggle('hidden', !msg);
      inp.classList.toggle('error', !!msg);
      if (msg) valid = false;
    };

    setErr('err-reg-name', name ? '' : 'Full name is required.');
    setErr('err-reg-email', email ? (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Invalid email address.' : '') : 'Email is required.');
    setErr('err-reg-password', password ? (password.length < 6 ? 'Password must be at least 6 characters.' : '') : 'Password is required.');
    if (!valid) return;

    btn.disabled = true; btn.textContent = 'Creating Account…';
    alert.innerHTML = '';

    try {
      const { user } = await API.register({ name, email, password });
      App.setUser(user);
      Toast.success(`Welcome to ShopWave, ${user.name}! 🎉`);
      Router.navigate('/');
    } catch (err) {
      alert.innerHTML = `<div class="alert alert-error">⚠️ ${err.message}</div>`;
      btn.disabled = false; btn.textContent = 'Create Account';
    }
  });
}
