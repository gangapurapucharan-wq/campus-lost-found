import { apiRequest } from './api.js';
import { checkAuth } from './auth.js';

const user = JSON.parse(localStorage.getItem('user') || 'null');
if (!user || user.role !== 'admin') {
  window.location.href = 'login.html';
}
checkAuth();

async function loadAdmin() {
  try {
    const [statsData, usersData] = await Promise.all([
      apiRequest('/admin/stats'),
      apiRequest('/admin/users')
    ]);

    const { usersCount, itemsCount, claimsCount } = statsData.stats;
    document.getElementById('stats-grid').innerHTML = `
      <div class="card"><h3>Total Users</h3><p style="font-size:1.75rem; font-weight:700;">${usersCount}</p></div>
      <div class="card"><h3>Total Items</h3><p style="font-size:1.75rem; font-weight:700;">${itemsCount}</p></div>
      <div class="card"><h3>Total Claims</h3><p style="font-size:1.75rem; font-weight:700;">${claimsCount}</p></div>
    `;

    document.getElementById('users-list').innerHTML = usersData.users.map(u => `
      <div class="card">
        <h3>${u.name}</h3>
        <p>${u.email}</p>
        <span class="badge badge-returned">${u.role}</span>
      </div>
    `).join('');
  } catch (err) {
    console.error(err);
  }
}

loadAdmin();
