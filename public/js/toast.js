// ─── Toast Notification System ───────────────────────────────────────────────
const Toast = {
  show(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-text">${message}</span>
      <span class="toast-close" role="button" aria-label="Dismiss">✕</span>
    `;
    const close = toast.querySelector('.toast-close');
    const dismiss = () => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    };
    close.addEventListener('click', dismiss);
    container.appendChild(toast);
    setTimeout(dismiss, duration);
    return toast;
  },
  success: (msg) => Toast.show(msg, 'success'),
  error: (msg) => Toast.show(msg, 'error', 5000),
  warning: (msg) => Toast.show(msg, 'warning'),
  info: (msg) => Toast.show(msg, 'info'),
};
