/* =============================================
   AUTH.JS — Login & Signup Logic
   ============================================= */

function switchAuthTab(tab) {
  const loginForm = document.getElementById('form-login');
  const signupForm = document.getElementById('form-signup');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const indicator = document.getElementById('tab-indicator');

  clearErrors();

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    indicator.classList.remove('right');
  } else {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabSignup.classList.add('active');
    indicator.classList.add('right');
  }
}

function clearErrors() {
  document.getElementById('login-error').textContent = '';
  document.getElementById('signup-error').textContent = '';
}

function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.animation = 'none';
  requestAnimationFrame(() => { el.style.animation = 'fadeDown 0.3s ease'; });
}

function setLoading(btnId, loaderId, isLoading) {
  const btn = document.getElementById(btnId);
  const loader = document.getElementById(loaderId);
  const span = btn.querySelector('span');
  btn.disabled = isLoading;
  if (isLoading) {
    span.style.display = 'none';
    loader.classList.remove('hidden');
  } else {
    span.style.display = '';
    loader.classList.add('hidden');
  }
}

function handleLogin(e) {
  e.preventDefault();
  clearErrors();

  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const remember = document.getElementById('remember-me').checked;

  setLoading('btn-login', 'btn-login .btn-loader', false);

  // Simulate async
  setTimeout(() => {
    const users = getUsers();
    const user = users[email];

    if (!user) {
      showError('login-error', '⚠️ No account found with this email.');
      return;
    }
    if (user.password !== hashPassword(password)) {
      showError('login-error', '⚠️ Incorrect password. Try again.');
      return;
    }

    if (remember) {
      localStorage.setItem('tf_session', email);
    }

    setCurrentUser(user);
    showToast('Welcome back, ' + user.name.split(' ')[0] + '! 👋');
    navigateTo('todos');
    document.getElementById('form-login').reset();
  }, 400);
}

function handleSignup(e) {
  e.preventDefault();
  clearErrors();

  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim().toLowerCase();
  const password = document.getElementById('signup-password').value;
  const confirm = document.getElementById('signup-confirm').value;

  if (name.length < 2) {
    showError('signup-error', '⚠️ Please enter your full name.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('signup-error', '⚠️ Enter a valid email address.');
    return;
  }
  if (password.length < 6) {
    showError('signup-error', '⚠️ Password must be at least 6 characters.');
    return;
  }
  if (password !== confirm) {
    showError('signup-error', '⚠️ Passwords don\'t match.');
    return;
  }

  setTimeout(() => {
    const users = getUsers();
    if (users[email]) {
      showError('signup-error', '⚠️ An account already exists with this email.');
      return;
    }

    const newUser = {
      name,
      email,
      password: hashPassword(password),
      username: '',
      bio: '',
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      joinedAt: new Date().toISOString(),
    };

    users[email] = newUser;
    saveUsers(users);
    localStorage.setItem('tf_session', email);

    setCurrentUser(newUser);
    showToast('Welcome to TaskFlow, ' + name.split(' ')[0] + '! 🎉');
    navigateTo('todos');
    document.getElementById('form-signup').reset();
  }, 400);
}

function logout() {
  if (!confirm('Are you sure you want to logout?')) return;
  localStorage.removeItem('tf_session');
  setCurrentUser(null);
  navigateTo('auth');
  showToast('Logged out successfully.');
}
