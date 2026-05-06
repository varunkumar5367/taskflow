/* =============================================
   PROFILE.JS — User Profile Logic
   ============================================= */

let isEditing = false;

function initProfilePage() {
  const user = getCurrentUser();
  if (!user) return;

  // Hero
  const avatarLarge = document.getElementById('profile-avatar-large');
  avatarLarge.textContent = getInitials(user.name);
  avatarLarge.style.background = user.avatarColor;

  document.getElementById('profile-display-name').textContent = user.name;
  document.getElementById('profile-display-email').textContent = user.email;
  document.getElementById('profile-display-joined').textContent = 'Member since ' + formatDate(user.joinedAt);

  // Fields
  document.getElementById('field-name').value = user.name;
  document.getElementById('field-username').value = user.username || '';
  document.getElementById('field-bio').value = user.bio || '';

  // Build color swatches
  const swatches = document.getElementById('color-swatches');
  swatches.innerHTML = '';
  AVATAR_COLORS.forEach((color, i) => {
    const swatch = document.createElement('button');
    swatch.className = 'color-swatch' + (color === user.avatarColor ? ' selected' : '');
    swatch.style.background = color;
    swatch.title = `Color ${i + 1}`;
    swatch.onclick = () => selectAvatarColor(color, swatch);
    swatches.appendChild(swatch);
  });

  // Reset edit mode
  if (isEditing) toggleEditMode();
  clearPasswordFields();
}

function toggleEditMode() {
  isEditing = !isEditing;

  const fields = ['field-name', 'field-username', 'field-bio'];
  fields.forEach(id => {
    document.getElementById(id).disabled = !isEditing;
  });

  const editBtn = document.getElementById('edit-toggle-btn');
  const saveBtn = document.getElementById('btn-save-profile');
  const colorSection = document.getElementById('color-picker-section');

  if (isEditing) {
    editBtn.textContent = 'Cancel';
    editBtn.style.color = 'var(--accent)';
    saveBtn.classList.remove('hidden');
    colorSection.classList.remove('hidden');
    document.getElementById('field-name').focus();
  } else {
    editBtn.textContent = 'Edit';
    editBtn.style.color = '';
    saveBtn.classList.add('hidden');
    colorSection.classList.add('hidden');
    // Restore original values
    const user = getCurrentUser();
    document.getElementById('field-name').value = user.name;
    document.getElementById('field-username').value = user.username || '';
    document.getElementById('field-bio').value = user.bio || '';
  }
}

function selectAvatarColor(color, swatchEl) {
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
  swatchEl.classList.add('selected');

  // Live preview
  document.getElementById('profile-avatar-large').style.background = color;
  document.getElementById('header-avatar').style.background = color;

  // Temp store pending save
  swatchEl._selectedColor = color;
  document.getElementById('color-swatches')._pendingColor = color;
}

function saveProfile() {
  const name = document.getElementById('field-name').value.trim();
  const username = document.getElementById('field-username').value.trim();
  const bio = document.getElementById('field-bio').value.trim();
  const pendingColor = document.getElementById('color-swatches')._pendingColor;

  if (!name || name.length < 2) {
    showToast('⚠️ Name must be at least 2 characters');
    return;
  }

  const updates = { name, username, bio };
  if (pendingColor) updates.avatarColor = pendingColor;

  const updated = updateCurrentUser(updates);

  // Update UI
  document.getElementById('profile-display-name').textContent = updated.name;
  document.getElementById('header-avatar').textContent = getInitials(updated.name);
  document.getElementById('profile-avatar-large').textContent = getInitials(updated.name);

  if (pendingColor) {
    document.getElementById('profile-avatar-large').style.background = pendingColor;
    document.getElementById('header-avatar').style.background = pendingColor;
  }

  toggleEditMode();
  showToast('Profile saved! ✓');
}

function changePassword() {
  const curPw = document.getElementById('field-cur-pw').value;
  const newPw = document.getElementById('field-new-pw').value;
  const msgEl = document.getElementById('pw-change-msg');

  msgEl.style.color = 'var(--error)';
  msgEl.textContent = '';

  if (!curPw || !newPw) {
    msgEl.textContent = '⚠️ Fill in both fields.';
    return;
  }
  if (newPw.length < 6) {
    msgEl.textContent = '⚠️ New password must be 6+ characters.';
    return;
  }

  const user = getCurrentUser();
  if (user.password !== hashPassword(curPw)) {
    msgEl.textContent = '⚠️ Current password is incorrect.';
    return;
  }
  if (curPw === newPw) {
    msgEl.textContent = '⚠️ New password must be different.';
    return;
  }

  updateCurrentUser({ password: hashPassword(newPw) });
  msgEl.style.color = 'var(--success)';
  msgEl.textContent = '✓ Password changed successfully!';
  clearPasswordFields();
  setTimeout(() => { msgEl.textContent = ''; }, 3000);
}

function clearPasswordFields() {
  document.getElementById('field-cur-pw').value = '';
  document.getElementById('field-new-pw').value = '';
  document.getElementById('pw-change-msg').textContent = '';
}
