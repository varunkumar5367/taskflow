/* =============================================
   TEMPLATES.JS — Daily Templates Feature
   Save recurring tasks once, add with one tap.
   ============================================= */

// ---- Storage helpers ----
function getTemplates() {
  const user = getCurrentUser();
  if (!user) return [];
  return JSON.parse(localStorage.getItem(`tf_templates_${user.email}`) || '[]');
}

function saveTemplates(templates) {
  const user = getCurrentUser();
  if (!user) return;
  localStorage.setItem(`tf_templates_${user.email}`, JSON.stringify(templates));
}

// ---- Drawer open / close ----
function openTemplateDrawer() {
  document.getElementById('templates-drawer').classList.add('open');
  document.getElementById('drawer-overlay').classList.add('open');
  renderTemplateList();
  document.getElementById('new-tpl-input').focus();
}

function closeTemplateDrawer() {
  document.getElementById('templates-drawer').classList.remove('open');
  document.getElementById('drawer-overlay').classList.remove('open');
  document.getElementById('new-tpl-input').value = '';
}

// ---- Save a new template ----
function saveTemplate() {
  const input = document.getElementById('new-tpl-input');
  const text = input.value.trim();
  if (!text) {
    input.style.borderColor = 'var(--error)';
    setTimeout(() => { input.style.borderColor = ''; }, 1000);
    return;
  }

  const templates = getTemplates();

  // Prevent exact duplicates
  if (templates.some(t => t.text.toLowerCase() === text.toLowerCase())) {
    showToast('⚠️ Template already exists');
    input.select();
    return;
  }

  templates.push({
    id: Date.now().toString(),
    text,
    icon: pickIcon(text),
  });

  saveTemplates(templates);
  input.value = '';
  renderTemplateList();
  renderTemplateChips();
  updateTemplateBadge();
  showToast('Template saved ⚡');
}

// ---- Delete a template ----
function deleteTemplate(id) {
  const templates = getTemplates().filter(t => t.id !== id);
  saveTemplates(templates);
  renderTemplateList();
  renderTemplateChips();
  updateTemplateBadge();
  showToast('Template removed');
}

// ---- Add single template to today's tasks ----
function addTemplateToToday(id) {
  const templates = getTemplates();
  const tpl = templates.find(t => t.id === id);
  if (!tpl) return;

  const todos = getTodos();
  // Check if already in today's active tasks to avoid spam
  const alreadyExists = todos.some(
    td => !td.completed && td.text.toLowerCase() === tpl.text.toLowerCase()
  );
  if (alreadyExists) {
    showToast('Already in your list!');
    return;
  }

  const newTodo = {
    id: Date.now().toString(),
    text: tpl.text,
    completed: false,
    createdAt: new Date().toISOString(),
    fromTemplate: true,
  };
  todos.unshift(newTodo);
  saveTodos(todos);
  renderTodos();
  showToast(`Added: "${tpl.text.slice(0, 28)}${tpl.text.length > 28 ? '…' : ''}" ✓`);
}

// ---- Add ALL templates to today's tasks ----
function addAllTemplatesToToday() {
  const templates = getTemplates();
  if (!templates.length) return;

  const todos = getTodos();
  let addedCount = 0;

  templates.forEach(tpl => {
    const alreadyExists = todos.some(
      td => !td.completed && td.text.toLowerCase() === tpl.text.toLowerCase()
    );
    if (!alreadyExists) {
      todos.unshift({
        id: (Date.now() + Math.random()).toString(),
        text: tpl.text,
        completed: false,
        createdAt: new Date().toISOString(),
        fromTemplate: true,
      });
      addedCount++;
    }
  });

  if (addedCount === 0) {
    showToast('All templates are already in your list!');
    return;
  }

  saveTodos(todos);
  renderTodos();
  closeTemplateDrawer();
  showToast(`${addedCount} task${addedCount > 1 ? 's' : ''} added to today! ⚡`);
}

// ---- Render template list inside the drawer ----
function renderTemplateList() {
  const templates = getTemplates();
  const list = document.getElementById('tpl-list');
  const empty = document.getElementById('tpl-empty');
  const addAllBtn = document.getElementById('tpl-add-all-btn');

  // Clear existing items (keep empty state el)
  list.querySelectorAll('.tpl-item').forEach(el => el.remove());

  if (templates.length === 0) {
    empty.style.display = 'flex';
    addAllBtn.classList.add('hidden');
    return;
  }

  empty.style.display = 'none';
  addAllBtn.classList.remove('hidden');

  templates.forEach(tpl => {
    const item = document.createElement('div');
    item.className = 'tpl-item';
    item.id = `tpl-item-${tpl.id}`;
    item.innerHTML = `
      <span class="tpl-item-icon">${tpl.icon}</span>
      <span class="tpl-item-text">${escapeHtml(tpl.text)}</span>
      <div class="tpl-item-actions">
        <button class="tpl-item-btn add-one" onclick="addTemplateToToday('${tpl.id}')" title="Add to today">+</button>
        <button class="tpl-item-btn del" onclick="deleteTemplate('${tpl.id}')" title="Delete">✕</button>
      </div>
    `;
    list.appendChild(item);
  });
}

// ---- Render horizontal chip row on the todo page ----
function renderTemplateChips() {
  const templates = getTemplates();
  const row = document.getElementById('tpl-chips-row');
  if (!row) return;
  row.innerHTML = '';

  templates.forEach(tpl => {
    const chip = document.createElement('button');
    chip.className = 'tpl-chip';
    chip.title = `Add "${tpl.text}" to today`;
    chip.innerHTML = `<span class="tpl-chip-icon">${tpl.icon}</span>${escapeHtml(tpl.text)}`;
    chip.onclick = () => {
      addTemplateToToday(tpl.id);
      // Pulse animation
      chip.style.transform = 'scale(0.92)';
      setTimeout(() => { chip.style.transform = ''; }, 150);
    };
    row.appendChild(chip);
  });
}

// ---- Update the badge counter on the ⚡ button ----
function updateTemplateBadge() {
  const count = getTemplates().length;
  const badge = document.getElementById('tpl-badge');
  if (!badge) return;
  if (count > 0) {
    badge.textContent = count;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// ---- Auto-pick an emoji icon based on task keywords ----
function pickIcon(text) {
  const t = text.toLowerCase();
  if (/workout|gym|exercise|run|jog|yoga|walk/.test(t)) return '🏋️';
  if (/email|mail|inbox/.test(t)) return '📧';
  if (/meeting|call|standup|sync/.test(t)) return '📞';
  if (/read|book|study|learn/.test(t)) return '📚';
  if (/water|drink|hydrat/.test(t)) return '💧';
  if (/meditat|mindful|breath/.test(t)) return '🧘';
  if (/breakfast|lunch|dinner|eat|meal|cook/.test(t)) return '🍽️';
  if (/sleep|rest|nap/.test(t)) return '😴';
  if (/plan|schedule|review|journal/.test(t)) return '📋';
  if (/code|dev|build|deploy/.test(t)) return '💻';
  if (/clean|wash|laundry/.test(t)) return '🧹';
  if (/shop|buy|groceries/.test(t)) return '🛒';
  if (/music|practice|guitar|piano/.test(t)) return '🎵';
  return '⚡';
}

// ---- Hook into initTodosPage (called after page loads) ----
// We patch the existing initTodosPage to also render chips + badge
const _origInitTodosPage = initTodosPage;
// Override initTodosPage globally so chips render on every visit
window.initTodosPage = function () {
  _origInitTodosPage();
  renderTemplateChips();
  updateTemplateBadge();
};
