/* =============================================
   APP.JS — Router, State, Utilities
   ============================================= */

// ---- State ----
const State = {
  currentUser: null,
  currentPage: 'auth',
  currentFilter: 'all',
};

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  // Check for existing session
  const savedEmail = localStorage.getItem('tf_session');
  if (savedEmail) {
    const users = getUsers();
    const user = users[savedEmail];
    if (user) {
      State.currentUser = user;
      navigateTo('todos');
      return;
    }
  }
  navigateTo('auth');
});

// ---- Router ----
function navigateTo(page) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(p => { p.classList.remove('active'); p.classList.add('hidden'); });

  const target = document.getElementById(`page-${page}`);
  if (target) {
    target.classList.remove('hidden');
    setTimeout(() => target.classList.add('active'), 10);
  }

  State.currentPage = page;

  const nav = document.getElementById('bottom-nav');
  if (page === 'auth') {
    nav.classList.remove('visible');
  } else {
    nav.classList.add('visible');
  }

  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const activeNav = document.getElementById(`nav-${page}`);
  if (activeNav) activeNav.classList.add('active');

  // Page-specific init
  if (page === 'todos') initTodosPage();
  if (page === 'profile') initProfilePage();
}

// ---- User Storage ----
function getUsers() {
  return JSON.parse(localStorage.getItem('tf_users') || '{}');
}
function saveUsers(users) {
  localStorage.setItem('tf_users', JSON.stringify(users));
}
function getCurrentUser() {
  return State.currentUser;
}
function setCurrentUser(user) {
  State.currentUser = user;
}
function updateCurrentUser(updates) {
  const users = getUsers();
  const updated = { ...State.currentUser, ...updates };
  users[updated.email] = updated;
  saveUsers(users);
  State.currentUser = updated;
  return updated;
}

// ---- Utilities ----
function showToast(msg, duration = 2500) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

function hashPassword(pw) {
  return btoa(encodeURIComponent(pw));
}

function getInitials(name) {
  return name.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁';
  }
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return '☀️ Good morning';
  if (h < 17) return '🌤 Good afternoon';
  return '🌙 Good evening';
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const AVATAR_COLORS = [
  'linear-gradient(135deg, #6C63FF, #8B84FF)',
  'linear-gradient(135deg, #FF6584, #FF8FA3)',
  'linear-gradient(135deg, #43E8C8, #26C6A8)',
  'linear-gradient(135deg, #FFB347, #FF8C00)',
  'linear-gradient(135deg, #A78BFA, #7C3AED)',
  'linear-gradient(135deg, #F472B6, #EC4899)',
  'linear-gradient(135deg, #34D399, #10B981)',
  'linear-gradient(135deg, #60A5FA, #3B82F6)',
];
