/* =============================================
   TODOS.JS — Task Management Logic
   ============================================= */

function getTodos() {
  const user = getCurrentUser();
  if (!user) return [];
  return JSON.parse(localStorage.getItem(`tf_todos_${user.email}`) || '[]');
}

function saveTodos(todos) {
  const user = getCurrentUser();
  if (!user) return;
  localStorage.setItem(`tf_todos_${user.email}`, JSON.stringify(todos));
}

function initTodosPage() {
  const user = getCurrentUser();
  if (!user) return;

  // Header
  document.getElementById('todo-greeting').textContent = getGreeting() + ', ' + user.name.split(' ')[0] + '!';
  document.getElementById('todo-date').textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  });

  // Avatar
  const avatar = document.getElementById('header-avatar');
  avatar.textContent = getInitials(user.name);
  avatar.style.background = user.avatarColor;

  renderTodos();
}

function setFilter(filter, btn) {
  State.currentFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderTodos();
}

function renderTodos() {
  const todos = getTodos();
  const list = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');

  const filtered = todos.filter(t => {
    if (State.currentFilter === 'active') return !t.completed;
    if (State.currentFilter === 'completed') return t.completed;
    return true;
  });

  // Update stats
  document.getElementById('stat-total').textContent = todos.length;
  document.getElementById('stat-active').textContent = todos.filter(t => !t.completed).length;
  document.getElementById('stat-done').textContent = todos.filter(t => t.completed).length;

  // Clear existing items
  const existing = list.querySelectorAll('.todo-item');
  existing.forEach(el => el.remove());

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  filtered.forEach(todo => {
    const item = createTodoElement(todo);
    list.appendChild(item);
  });
}

function createTodoElement(todo) {
  const div = document.createElement('div');
  div.className = `todo-item${todo.completed ? ' completed' : ''}`;
  div.id = `todo-${todo.id}`;

  div.innerHTML = `
    <div class="todo-check${todo.completed ? ' checked' : ''}" onclick="toggleTodo('${todo.id}')"></div>
    <div class="todo-content">
      <div class="todo-text" id="text-${todo.id}">${escapeHtml(todo.text)}</div>
      <div class="todo-meta">${formatDate(todo.createdAt)}</div>
    </div>
    <div class="todo-actions">
      <button class="todo-btn edit" onclick="startEdit('${todo.id}')" title="Edit">✏️</button>
      <button class="todo-btn delete" onclick="deleteTodo('${todo.id}')" title="Delete">🗑</button>
    </div>
  `;
  return div;
}

function addTask() {
  const input = document.getElementById('new-task-input');
  const text = input.value.trim();
  if (!text) {
    input.classList.add('shake');
    setTimeout(() => input.classList.remove('shake'), 300);
    return;
  }

  const todos = getTodos();
  const newTodo = {
    id: Date.now().toString(),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  todos.unshift(newTodo);
  saveTodos(todos);
  input.value = '';
  renderTodos();
  showToast('Task added ✓');
}

function toggleTodo(id) {
  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  todo.completed = !todo.completed;
  saveTodos(todos);

  // Animate the item
  const item = document.getElementById(`todo-${id}`);
  if (item) {
    item.style.transform = 'scale(0.98)';
    setTimeout(() => { item.style.transform = ''; renderTodos(); }, 150);
  } else {
    renderTodos();
  }

  if (todo.completed) showToast('Task completed! 🎉');
}

function startEdit(id) {
  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  const textEl = document.getElementById(`text-${id}`);
  const originalText = todo.text;

  // Replace text with input
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit-input';
  input.value = originalText;
  input.maxLength = 120;

  textEl.replaceWith(input);
  input.focus();
  input.select();

  // Edit action buttons
  const actions = document.querySelector(`#todo-${id} .todo-actions`);
  actions.innerHTML = `
    <button class="todo-btn" onclick="saveEdit('${id}')" title="Save">✅</button>
    <button class="todo-btn" onclick="cancelEdit('${id}', \`${escapeHtml(originalText)}\`)" title="Cancel">❌</button>
  `;

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveEdit(id);
    if (e.key === 'Escape') cancelEdit(id, originalText);
  });
}

function saveEdit(id) {
  const input = document.querySelector(`#todo-${id} .todo-edit-input`);
  if (!input) return;
  const newText = input.value.trim();
  if (!newText) return;

  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.text = newText;
    saveTodos(todos);
  }
  renderTodos();
  showToast('Task updated ✓');
}

function cancelEdit(id, originalText) {
  renderTodos();
}

function deleteTodo(id) {
  const item = document.getElementById(`todo-${id}`);
  if (item) {
    item.style.opacity = '0';
    item.style.transform = 'translateX(20px)';
    item.style.transition = 'all 0.25s ease';
    setTimeout(() => {
      const todos = getTodos().filter(t => t.id !== id);
      saveTodos(todos);
      renderTodos();
    }, 250);
  }
  showToast('Task removed');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}
