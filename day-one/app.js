// ── State ──────────────────────────────────────────────────────────────────
let todos = JSON.parse(localStorage.getItem('todos') || '[]');
let filter = 'all'; // 'all' | 'active' | 'completed'

// ── DOM refs ───────────────────────────────────────────────────────────────
const input         = document.getElementById('todo-input');
const addBtn        = document.getElementById('add-btn');
const list          = document.getElementById('todo-list');
const emptyState    = document.getElementById('empty-state');
const footer        = document.getElementById('footer');
const itemsLeft     = document.getElementById('items-left');
const clearBtn      = document.getElementById('clear-completed');
const filterBtns    = document.querySelectorAll('.filter-btn');

// ── Helpers ────────────────────────────────────────────────────────────────
function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function getFiltered() {
  if (filter === 'active')    return todos.filter(t => !t.done);
  if (filter === 'completed') return todos.filter(t => t.done);
  return todos;
}

// ── Render ─────────────────────────────────────────────────────────────────
function render() {
  const visible = getFiltered();
  list.innerHTML = '';

  visible.forEach(todo => {
    const li = document.createElement('li');
    li.className = [
      'flex items-center gap-3 bg-white px-4 py-3 rounded-xl shadow-sm',
      'border border-gray-100 group transition-all duration-150',
      todo.done ? 'opacity-60' : ''
    ].join(' ');

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.className = 'w-5 h-5 accent-indigo-600 cursor-pointer flex-shrink-0';
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // Text (double-click to edit)
    const span = document.createElement('span');
    span.textContent = todo.text;
    span.className = [
      'flex-1 text-gray-700 text-sm break-all cursor-pointer select-none',
      todo.done ? 'line-through text-gray-400' : ''
    ].join(' ');
    span.addEventListener('dblclick', () => startEdit(todo.id, span, li));

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M6 18L18 6M6 6l12 12"/>
      </svg>`;
    delBtn.className = [
      'opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500',
      'transition-all duration-150 flex-shrink-0'
    ].join(' ');
    delBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.append(checkbox, span, delBtn);
    list.appendChild(li);
  });

  // Empty state
  const isEmpty = visible.length === 0;
  emptyState.classList.toggle('hidden', !isEmpty);
  list.classList.toggle('hidden', isEmpty);

  // Footer
  const activeCount = todos.filter(t => !t.done).length;
  const hasCompleted = todos.some(t => t.done);
  footer.classList.toggle('hidden', todos.length === 0);
  itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
  clearBtn.classList.toggle('invisible', !hasCompleted);

  // Filter button styles
  filterBtns.forEach(btn => {
    const active = btn.dataset.filter === filter;
    btn.className = [
      'filter-btn flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-150',
      active
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-gray-500 hover:bg-gray-100'
    ].join(' ');
  });
}

// ── Actions ────────────────────────────────────────────────────────────────
function addTodo() {
  const text = input.value.trim();
  if (!text) {
    input.focus();
    input.classList.add('ring-2', 'ring-red-400', 'border-red-400');
    setTimeout(() => input.classList.remove('ring-2', 'ring-red-400', 'border-red-400'), 1000);
    return;
  }
  todos.push({ id: generateId(), text, done: false });
  input.value = '';
  save();
  render();
}

function toggleTodo(id) {
  todos = todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function startEdit(id, span, li) {
  const todo = todos.find(t => t.id === id);
  if (!todo || todo.done) return;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.value = todo.text;
  editInput.className = 'flex-1 text-sm text-gray-700 border-b-2 border-indigo-400 outline-none bg-transparent';

  span.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  function commit() {
    const newText = editInput.value.trim();
    if (newText) {
      todos = todos.map(t => t.id === id ? { ...t, text: newText } : t);
      save();
    }
    render();
  }

  editInput.addEventListener('blur', commit);
  editInput.addEventListener('keydown', e => {
    if (e.key === 'Enter')  commit();
    if (e.key === 'Escape') render(); // cancel
  });
}

// ── Event listeners ────────────────────────────────────────────────────────
addBtn.addEventListener('click', addTodo);

input.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.done);
  save();
  render();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    render();
  });
});

// ── Init ───────────────────────────────────────────────────────────────────
render();
