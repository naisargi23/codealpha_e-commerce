// ─── Client-side Router ──────────────────────────────────────────────────────
const Router = (() => {
  const routes = {};
  let currentPath = null;

  function register(path, handler) {
    routes[path] = handler;
  }

  function getParams(pattern, path) {
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');
    if (patternParts.length !== pathParts.length) return null;
    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }
    return params;
  }

  function resolve(path) {
    // Try exact match first
    if (routes[path]) return { handler: routes[path], params: {} };
    // Try pattern match
    for (const pattern of Object.keys(routes)) {
      if (pattern.includes(':')) {
        const params = getParams(pattern, path);
        if (params !== null) return { handler: routes[pattern], params };
      }
    }
    return null;
  }

  function navigate(path, pushState = true) {
    if (pushState && path !== window.location.pathname) {
      history.pushState(null, '', path);
    }
    const app = document.getElementById('app');
    app.innerHTML = `<div class="container" style="padding-top:80px"><div class="spinner"></div></div>`;

    const match = resolve(path);
    if (match) {
      match.handler(match.params, app);
    } else {
      app.innerHTML = `
        <div class="page"><div class="container">
          <div class="empty-state">
            <div class="empty-icon">🔍</div>
            <div class="empty-title">Page Not Found</div>
            <div class="empty-text">The page you're looking for doesn't exist.</div>
            <button class="btn btn-primary mt-4" onclick="Router.navigate('/')">Go Home</button>
          </div>
        </div></div>`;
    }
    currentPath = path;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function init() {
    // Handle popstate (back/forward)
    window.addEventListener('popstate', () => navigate(window.location.pathname, false));

    // Intercept all internal link clicks
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-link]');
      if (link) {
        e.preventDefault();
        navigate(link.getAttribute('href'));
      }
    });
  }

  return { register, navigate, init, getCurrentPath: () => currentPath };
})();
