// Estado
const STORAGE_KEY = 'todos:v1';
let todos = [];
let filter = 'all'; // 'all' | 'active' | 'completed'

// Elementos
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const stats = document.getElementById('stats');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const toggleAllBtn = document.getElementById('toggle-all');

// Utilidades
const uid = () => Math.random().toString(36).slice(2, 10);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ todos, filter }));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.todos)) todos = data.todos;
    if (['all', 'active', 'completed'].includes(data.filter)) filter = data.filter;
  } catch (e) {
    // Ignorar errores de parseo
  }
}

function setFilter(next) {
  filter = next;
  filterBtns.forEach(btn => {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  render();
  save();
}

function addTodo(title) {
  const text = title.trim();
  if (!text) return;
  todos.unshift({ id: uid(), title: text, completed: false, createdAt: Date.now() });
  input.value = '';
  render();
  save();
}

function toggleTodo(id) {
  const t = todos.find(t => t.id === id);
  if (!t) return;
  t.completed = !t.completed;
  render();
  save();
}

function removeTodo(id) {
  todos = todos.filter(t => t.id !== id);
  render();
  save();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  render();
  save();
}

function toggleAll() {
  const hasActive = todos.some(t => !t.completed);
  todos = todos.map(t => ({ ...t, completed: hasActive }));
  render();
  save();
}

function editTodo(id, newTitle) {
  const t = todos.find(t => t.id === id);
  if (!t) return;
  const text = newTitle.trim();
  if (!text) return;
  t.title = text;
  render();
  save();
}

function filteredTodos() {
  if (filter === 'active') return todos.filter(t => !t.completed);
  if (filter === 'completed') return todos.filter(t => t.completed);
  return todos;
}

function render() {
  const items = filteredTodos();
  list.innerHTML = '';

  if (items.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'todo-item';
    empty.innerHTML = `<span class="title">No hay tareas en este filtro.</span>`;
    list.appendChild(empty);
  } else {
    for (const t of items) {
      const li = document.createElement('li');
      li.className = `todo-item ${t.completed ? 'completed' : ''}`;
      li.dataset.id = t.id;

      li.innerHTML = `
        <input type="checkbox" class="checkbox" ${t.completed ? 'checked' : ''} aria-label="Marcar tarea">
        <span class="title">${escapeHTML(t.title)}</span>
        <div class="actions">
          <button class="icon-btn edit" aria-label="Editar">Editar</button>
          <button class="icon-btn danger" aria-label="Eliminar">Eliminar</button>
        </div>
      `;

      const checkbox = li.querySelector('.checkbox');
      const delBtn = li.querySelector('.danger');
      const editBtn = li.querySelector('.edit');

      checkbox.addEventListener('change', () => toggleTodo(t.id));
      delBtn.addEventListener('click', () => removeTodo(t.id));
      editBtn.addEventListener('click', () => {
        const span = li.querySelector('.title');
        const inputEdit = document.createElement('input');
        inputEdit.type = 'text';
        inputEdit.value = t.title;
        inputEdit.className = 'edit-input';
        li.replaceChild(inputEdit, span);
        inputEdit.focus();

        inputEdit.addEventListener('blur', () => {
          editTodo(t.id, inputEdit.value);
        });
        inputEdit.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            editTodo(t.id, inputEdit.value);
          }
        });
      });

      list.appendChild(li);
    }
  }

  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const active = total - completed;

  stats.textContent = `Total: ${total} • Activas: ${active} • Completadas: ${completed}`;
}

// Seguridad mínima de texto
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

// Eventos
form.addEventListener('submit', e => {
  e.preventDefault();
  addTodo(input.value);
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

clearCompletedBtn.addEventListener('click', clearCompleted);
toggleAllBtn.addEventListener('click', toggleAll);

// Init
load();
setFilter(filter);
render();