/* ===================== CONFIG ===================== */
const BASE = 'https://todoapitest.juansegaliz.com/Todos';
document.getElementById('api-url').textContent = BASE;

/* Helpers */
const el = id => document.getElementById(id);
const todosContainer = el('todos-container');
const totalSpan = el('total');
const formMsg = el('form-msg');
const listMsg = el('list-msg');
let currentCompleted = false;

/* ===================== CRUD ===================== */
async function fetchTodos() {
  todosContainer.innerHTML = '<p class="muted">Cargando...</p>';
  listMsg.textContent = '';
  try {
    const res = await fetch(BASE);
    if (!res.ok) throw new Error('Error al obtener todos');

    const data = await res.json();
    console.log("Respuesta API:", data);

    // ✅ Los todos vienen en data.data
    const items = data.data || [];

    if (!Array.isArray(items) || items.length === 0) {
      todosContainer.innerHTML = '<p class="muted">No hay tareas.</p>';
      totalSpan.textContent = '';
      return;
    }

    renderTodos(items);
  } catch (err) {
    todosContainer.innerHTML = `<p class="error">${err.message}</p>`;
  }
}

async function createTodo(payload) {
  formMsg.textContent = 'Guardando...';
  try {
    const res = await fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Error al crear');
    const data = await res.json();
    console.log("Creado:", data);
    formMsg.textContent = 'Creado correctamente ✅';
    await fetchTodos();
    resetForm();
  } catch (err) {
    formMsg.textContent = err.message;
  }
}

async function updateTodo(id, payload) {
  formMsg.textContent = 'Actualizando...';
  try {
    const res = await fetch(`${BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Error al actualizar');
    const data = await res.json();
    console.log("Actualizado:", data);
    formMsg.textContent = 'Actualizado correctamente ✅';
    await fetchTodos();
    resetForm();
  } catch (err) {
    formMsg.textContent = err.message;
  }
}

async function deleteTodo(id) {
  if (!confirm('¿Eliminar este todo?')) return;
  listMsg.textContent = 'Eliminando...';
  try {
    const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });

    // ✅ La API responde con 204 (sin contenido)
    if (res.status === 204) {
      console.log(`Todo ${id} eliminado (204 No Content)`);
      listMsg.textContent = 'Eliminado ✅';
      await fetchTodos();
      return;
    }

    // Si hay contenido, lo procesamos
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (res.ok) {
      console.log("Eliminado:", data);
      listMsg.textContent = 'Eliminado ✅';
      await fetchTodos();
    } else {
      throw new Error(data?.messages?.[0] || 'Error al eliminar');
    }
  } catch (err) {
    console.error(err);
    listMsg.textContent = err.message;
  }
}

/* ===================== RENDER ===================== */
function renderTodos(items) {
  todosContainer.innerHTML = '';
  totalSpan.textContent = `${items.length} tareas`;

  items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'todo';
    div.innerHTML = `
      <div class="meta">
        <p class="title">${escapeHtml(item.title || 'Sin título')}</p>
        <p class="desc">${escapeHtml(item.description || '')}</p>
        <div style="margin-top:8px">
          <span class="badge">${item.isCompleted ? '✅ Completado' : '⏳ Pendiente'}</span>
        </div>
      </div>
      <div class="controls">
        <button class="small" onclick='editItem(${JSON.stringify(item).replace(/'/g,"\\'")})'>Editar</button>
        <button class="small" onclick="deleteTodo(${item.id})">Eliminar</button>
      </div>
    `;
    todosContainer.appendChild(div);
  });
}

/* ===================== FORM ===================== */
function editItem(item) {
  el('form-title').textContent = 'Editar Todo';
  el('edit-id').value = item.id;
  el('title').value = item.title ?? '';
  el('desc').value = item.description ?? '';
  currentCompleted = !!item.isCompleted;
  el('toggle-completed').textContent = currentCompleted ? 'Completado' : 'Pendiente';
  formMsg.textContent = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
  el('form-title').textContent = 'Crear Todo';
  el('edit-id').value = '';
  el('title').value = '';
  el('desc').value = '';
  currentCompleted = false;
  el('toggle-completed').textContent = 'Pendiente';
  formMsg.textContent = '';
}

/* ===================== EVENTOS ===================== */
el('toggle-completed').addEventListener('click', () => {
  currentCompleted = !currentCompleted;
  el('toggle-completed').textContent = currentCompleted ? 'Completado' : 'Pendiente';
});

el('reset-btn').addEventListener('click', resetForm);
el('refresh').addEventListener('click', fetchTodos);

el('save-btn').addEventListener('click', async () => {
  const id = el('edit-id').value.trim();
  const title = el('title').value.trim();
  const desc = el('desc').value.trim();
  if (!title) {
    formMsg.textContent = 'El título es obligatorio';
    return;
  }

  // ✅ API espera isCompleted, no completed
  const payload = { title, description: desc, isCompleted: currentCompleted };

  if (id) {
    await updateTodo(id, payload);
  } else {
    await createTodo(payload);
  }
});

/* Utilidad */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* Inicializar */
fetchTodos();
