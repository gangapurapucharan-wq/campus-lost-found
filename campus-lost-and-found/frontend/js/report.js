import { apiRequest } from './api.js';
import { checkAuth } from './auth.js';

if (!localStorage.getItem('token')) {
  window.location.href = 'login.html';
}
checkAuth();

document.getElementById('report-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('report-msg');
  msg.textContent = '';

  const formData = new FormData();
  formData.append('type', document.getElementById('type').value);
  formData.append('title', document.getElementById('title').value.trim());
  formData.append('category', document.getElementById('category').value);
  formData.append('location', document.getElementById('location').value.trim());
  formData.append('date', document.getElementById('date').value);
  formData.append('description', document.getElementById('description').value.trim());
  const fileInput = document.getElementById('image');
  if (fileInput.files[0]) {
    formData.append('image', fileInput.files[0]);
  }

  try {
    await apiRequest('/items', { method: 'POST', body: formData });
    window.location.href = 'dashboard.html';
  } catch (err) {
    msg.textContent = err.message;
  }
});
