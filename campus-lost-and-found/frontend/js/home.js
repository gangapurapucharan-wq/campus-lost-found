import { apiRequest } from './api.js';
import { checkAuth } from './auth.js';

checkAuth();

const grid = document.getElementById('items-grid');
const modal = document.getElementById('claim-modal');

async function loadItems() {
  const search = document.getElementById('search-input').value.trim();
  const type = document.getElementById('type-filter').value;
  try {
    const data = await apiRequest(`/items?type=${encodeURIComponent(type)}&search=${encodeURIComponent(search)}`);
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

    if (!data.items.length) {
      grid.innerHTML = '<p>No items reported yet.</p>';
      return;
    }

    grid.innerHTML = data.items.map(item => `
      <div class="card">
        <div>
          ${item.image ? `<img src="${item.image}" alt="${item.title}" />` : ''}
          <span class="badge ${item.type === 'Lost' ? 'badge-lost' : 'badge-found'}">${item.type}</span>
          <span class="badge badge-returned">${item.status}</span>
          <h3 style="margin: 0.6rem 0 0.3rem;">${item.title}</h3>
          <p style="font-size:0.9rem; color:var(--muted); margin-bottom:0.5rem;">${item.description}</p>
          <p style="font-size:0.85rem;"><strong>Location:</strong> ${item.location}</p>
          <p style="font-size:0.85rem;"><strong>Date:</strong> ${item.date}</p>
        </div>
        ${currentUser && item.status === 'Open' && item.user?._id !== currentUser.id
          ? `<button class="btn btn-primary claim-btn" data-id="${item._id}" data-title="${item.title}" style="margin-top:0.85rem;">Claim Item</button>`
          : ''}
      </div>
    `).join('');

    document.querySelectorAll('.claim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('claim-item-id').value = btn.dataset.id;
        document.getElementById('claim-item-title').textContent = `Item: ${btn.dataset.title}`;
        modal.classList.add('open');
      });
    });
  } catch (err) {
    grid.innerHTML = `<p class="error-msg">${err.message}</p>`;
  }
}

document.getElementById('filter-btn').addEventListener('click', loadItems);
document.getElementById('close-modal').addEventListener('click', () => modal.classList.remove('open'));

document.getElementById('claim-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await apiRequest('/claims', {
      method: 'POST',
      body: JSON.stringify({
        itemId: document.getElementById('claim-item-id').value,
        proofDescription: document.getElementById('proof-desc').value.trim()
      })
    });
    modal.classList.remove('open');
    document.getElementById('claim-form').reset();
    alert('Claim submitted successfully!');
  } catch (err) {
    alert(err.message);
  }
});

loadItems();
