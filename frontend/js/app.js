// Shared utilities used across pages

function showAlert(containerId, message, type = 'danger') {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `<div class="alert alert-${type}">
    <span>${type === 'success' ? '✅' : type === 'info' ? 'ℹ️' : '❌'}</span> ${message}
  </div>`;
  setTimeout(() => { el.innerHTML = ''; }, 4000);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function getStatusBadge(status) {
  const map = {
    BOOKED: 'badge-booked',
    PICKED_UP: 'badge-picked',
    IN_TRANSIT: 'badge-transit',
    OUT_FOR_DELIVERY: 'badge-out',
    DELIVERED: 'badge-delivered'
  };
  const label = status?.replace(/_/g, ' ') || status;
  return `<span class="badge ${map[status] || 'badge-booked'}">${label}</span>`;
}

function getStatusIcon(status) {
  const icons = {
    BOOKED: '📦',
    PICKED_UP: '🚚',
    IN_TRANSIT: '🏭',
    OUT_FOR_DELIVERY: '🛵',
    DELIVERED: '✅'
  };
  return icons[status] || '📦';
}

function requireAuth(allowedRoles = []) {
  const user = getUser();
  if (!user || !getToken()) {
    window.location.href = '../pages/login.html';
    return null;
  }
  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    window.location.href = '../pages/dashboard.html';
    return null;
  }
  return user;
}

function renderNavUser() {
  const user = getUser();
  const el = document.getElementById('nav-user');
  if (!el) return;
  if (user) {
    el.innerHTML = `
      <span class="user-name">👤 ${user.name}</span>
      <button class="btn btn-secondary btn-sm" onclick="logout()">Logout</button>
    `;
  } else {
    el.innerHTML = `
      <a href="../pages/login.html" class="btn btn-secondary btn-sm">Login</a>
      <a href="../pages/register.html" class="btn btn-primary btn-sm">Register</a>
    `;
  }
}

function logout() {
  clearAuth();
  window.location.href = '../index.html';
}
