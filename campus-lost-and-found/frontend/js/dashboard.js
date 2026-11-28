import { apiRequest } from './api.js';
import { checkAuth } from './auth.js';

if (!localStorage.getItem('token')) {
  window.location.href = 'login.html';
}
checkAuth();

async function loadDashboard() {
  try {
    const [notifData, itemsData, manageData, myClaimsData] = await Promise.all([
      apiRequest('/notifications'),
      apiRequest('/items/my-items'),
      apiRequest('/claims/manage'),
      apiRequest('/claims/my-claims')
    ]);

    document.getElementById('notifications-list').innerHTML = notifData.notifications.length
      ? notifData.notifications.map(n => `<div class="card" style="margin-bottom:0.5rem; padding:0.75rem;">${n.message}</div>`).join('')
      : '<p style="color:var(--muted);">No notifications.</p>';

    document.getElementById('my-items').innerHTML = itemsData.items.length
      ? itemsData.items.map(i => `
          <div class="card">
            <div>
              <span class="badge ${i.type === 'Lost' ? 'badge-lost' : 'badge-found'}">${i.type}</span>
              <span class="badge badge-returned">${i.status}</span>
              <h3 style="margin-top:0.5rem;">${i.title}</h3>
              <p style="font-size:0.9rem; color:var(--muted);">${i.location} • ${i.date}</p>
            </div>
            <button class="btn btn-danger delete-item" data-id="${i._id}" style="margin-top:0.75rem;">Delete</button>
          </div>
        `).join('')
      : '<p style="color:var(--muted);">You have not reported any items yet.</p>';

    document.getElementById('manage-claims').innerHTML = manageData.claims.length
      ? manageData.claims.map(c => `
          <div class="card">
            <div>
              <h3>${c.item?.title || 'Item'}</h3>
              <p><strong>Claimant:</strong> ${c.claimant?.name} (${c.claimant?.email})</p>
              <p><strong>Proof:</strong> ${c.proofDescription}</p>
              <p><strong>Status:</strong> ${c.status}</p>
            </div>
            ${c.status === 'Pending' ? `
              <div style="display:flex; gap:0.5rem; margin-top:0.75rem;">
                <button class="btn btn-success claim-action" data-id="${c._id}" data-status="Approved">Approve</button>
                <button class="btn btn-danger claim-action" data-id="${c._id}" data-status="Rejected">Reject</button>
              </div>
            ` : ''}
          </div>
        `).join('')
      : '<p style="color:var(--muted);">No incoming claims.</p>';

    document.getElementById('my-claims').innerHTML = myClaimsData.claims.length
      ? myClaimsData.claims.map(c => `
          <div class="card">
            <h3>${c.item?.title || 'Item'}</h3>
            <p><strong>Proof:</strong> ${c.proofDescription}</p>
            <p><strong>Status:</strong> ${c.status}</p>
          </div>
        `).join('')
      : '<p style="color:var(--muted);">You have not submitted any claims.</p>';

    document.querySelectorAll('.delete-item').forEach(btn => {
      btn.addEventListener('click', async () => {
        await apiRequest(`/items/${btn.dataset.id}`, { method: 'DELETE' });
        loadDashboard();
      });
    });

    document.querySelectorAll('.claim-action').forEach(btn => {
      btn.addEventListener('click', async () => {
        await apiRequest(`/claims/${btn.dataset.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: btn.dataset.status })
        });
        loadDashboard();
      });
    });
  } catch (err) {
    console.error('Dashboard load error:', err);
  }
}

loadDashboard();
