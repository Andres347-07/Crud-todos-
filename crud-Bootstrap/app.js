/* ===================== CONFIG ===================== */
const BASE = "https://todoapitest.juansegaliz.com/Todos";
document.getElementById("api-url").textContent = BASE;

/* Helpers */
const el = (id) => document.getElementById(id);
const todosContainer = el("todos-container");
const totalSpan = el("total");
const formMsg = el("form-msg");
const listMsg = el("list-msg");
let currentCompleted = false;
let todosCache = [];

/* ===================== CRUD ===================== */
async function fetchTodos() {
  todosContainer.innerHTML = '<div class="text-muted">Cargando...</div>';
  listMsg.textContent = "";
  try {
    const res = await fetch(BASE);
    if (!res.ok) throw new Error("Error al obtener todos");

    const data = await res.json();
    console.log("Respuesta API:", data);

    const items = data.data || [];
    todosCache = items; // ✅ Guardar cache global

    if (!Array.isArray(items) || items.length === 0) {
      todosContainer.innerHTML = '<div class="text-muted">No hay tareas.</div>';
      totalSpan.textContent = "";
      return;
    }

    renderTodos(items);
  } catch (err) {
    todosContainer.innerHTML = `<div class="text-danger">${err.message}</div>`;
  }
}

async function createTodo(payload) {
  formMsg.textContent = "Guardando...";
  try {
    const res = await fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Error al crear");
    await res.json();
    formMsg.textContent = "✅ Creado correctamente";
    await fetchTodos();
    resetForm();
  } catch (err) {
    formMsg.textContent = err.message;
  }
}

async function updateTodo(id, payload) {
  formMsg.textContent = "Actualizando...";
  try {
    const res = await fetch(`${BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Error al actualizar");
    await res.json();
    formMsg.textContent = "✅ Actualizado correctamente";
    await fetchTodos();
    resetForm();
  } catch (err) {
    formMsg.textContent = err.message;
  }
}

async function deleteTodo(id) {
  if (!confirm("¿Eliminar este todo?")) return;
  listMsg.textContent = "Eliminando...";
  try {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    if (res.status === 204) {
      listMsg.textContent = "✅ Eliminado correctamente";
      await fetchTodos();
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (data.code === 200) {
      listMsg.textContent = "✅ Eliminado correctamente";
      await fetchTodos();
    } else {
      throw new Error(data.messages?.[0] || "Error al eliminar");
    }
  } catch (err) {
    listMsg.textContent = err.message;
  }
}

/* ===================== RENDER ===================== */
function renderTodos(items) {
  todosContainer.innerHTML = "";
  totalSpan.textContent = `${items.length} tareas`;

  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = "card p-3 mb-3 shadow-sm";
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-start">
        <div>
          <h5 class="fw-bold mb-1">${escapeHtml(item.title || "Sin título")}</h5>
          <p class="text-muted mb-2">${escapeHtml(item.description || "")}</p>
          <span class="badge ${item.isCompleted ? "bg-success" : "bg-warning text-dark"}">
            ${item.isCompleted ? "✅ Completado" : "⏳ Pendiente"}
          </span>
        </div>
        <div class="btn-group">
          <button class="btn btn-sm btn-outline-primary" onclick="editItemById(${item.id})">✏️ Editar</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteTodo(${item.id})">🗑 Eliminar</button>
        </div>
      </div>
    `;
    todosContainer.appendChild(div);
  });
}

/* ===================== FORM ===================== */
function editItemById(id) {
  const item = todosCache.find(t => t.id === id);
  if (item) editItem(item);
}

function editItem(item) {
  el("form-title").textContent = "Editar Todo";
  el("edit-id").value = item.id;
  el("title").value = item.title ?? "";
  el("desc").value = item.description ?? "";
  currentCompleted = !!item.isCompleted;
  el("toggle-completed").textContent = currentCompleted
    ? "Completado"
    : "Pendiente";
  formMsg.textContent = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  el("form-title").textContent = "Crear Todo";
  el("edit-id").value = "";
  el("title").value = "";
  el("desc").value = "";
  currentCompleted = false;
  el("toggle-completed").textContent = "Pendiente";
  formMsg.textContent = "";
}

/* ===================== EVENTOS ===================== */
el("toggle-completed").addEventListener("click", () => {
  currentCompleted = !currentCompleted;
  el("toggle-completed").textContent = currentCompleted
    ? "Completado"
    : "Pendiente";
});

el("reset-btn").addEventListener("click", resetForm);
el("refresh").addEventListener("click", fetchTodos);

el("save-btn").addEventListener("click", async () => {
  const id = el("edit-id").value.trim();
  const title = el("title").value.trim();
  const desc = el("desc").value.trim();
  if (!title) {
    formMsg.textContent = "El título es obligatorio";
    return;
  }

  const payload = { title, description: desc, isCompleted: currentCompleted };

  if (id) {
    await updateTodo(id, payload);
  } else {
    await createTodo(payload);
  }
});

/* Utilidad */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Inicializar */
fetchTodos();
