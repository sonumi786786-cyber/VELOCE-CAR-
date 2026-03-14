/* ═══════════════════════════════════════════════
   VELOCE — auth.js
   User auth state management (localStorage)
   ═══════════════════════════════════════════════ */

'use strict';

function getUser() {
  try {
    const raw = localStorage.getItem('veloce_user');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function logout() {
  localStorage.removeItem('veloce_user');
  window.location.href = 'index.html';
}

function updateNavAuth() {
  const user      = getUser();
  const loginBtn  = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const navUser   = document.getElementById('navUser');
  const navAvatar = document.getElementById('navAvatar');
  const navName   = document.getElementById('navName');

  if (user) {
    if (loginBtn)  loginBtn.style.display  = 'none';
    if (logoutBtn) logoutBtn.style.display = 'block';
    if (navUser)   navUser.style.display   = 'flex';
    if (navAvatar && user.avatar) navAvatar.src = user.avatar;
    if (navName)   navName.textContent = user.name?.split(' ')[0] || 'User';
  } else {
    if (loginBtn)  loginBtn.style.display  = 'block';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (navUser)   navUser.style.display   = 'none';
  }
}

// Expose globally
window.getUser  = getUser;
window.logout   = logout;
window.updateNavAuth = updateNavAuth;

document.addEventListener('DOMContentLoaded', updateNavAuth);