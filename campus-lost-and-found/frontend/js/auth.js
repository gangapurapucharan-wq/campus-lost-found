export function checkAuth() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const navLinks = document.getElementById('nav-links');
  if (!navLinks) return;

  if (token && user) {
    navLinks.innerHTML = `
      <li><a href="index.html">Feed</a></li>
      <li><a href="report.html">Report Item</a></li>
      <li><a href="dashboard.html">Dashboard</a></li>
      ${user.role === 'admin' ? '<li><a href="admin.html">Admin Panel</a></li>' : ''}
      <li><button id="logout-btn" class="btn btn-outline" style="padding: 0.35rem 0.75rem; font-size: 0.875rem;">Logout (${user.name})</button></li>
    `;
    document.getElementById('logout-btn')?.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'login.html';
    });
  } else {
    navLinks.innerHTML = `
      <li><a href="index.html">Feed</a></li>
      <li><a href="login.html" class="btn btn-primary" style="padding: 0.35rem 1rem; color:white;">Login / Register</a></li>
    `;
  }
}
