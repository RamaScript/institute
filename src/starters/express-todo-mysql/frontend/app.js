// Base URL of your Express REST API (you will build this in Steps 2–7)
const API_URL = "http://localhost:3000/api/todos";

// Local UI state
let todos = [];
let currentFilter = "all"; // "all" | "active" | "completed"

// DOM references
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const addBtn = document.getElementById("add-btn");
const listEl = document.getElementById("todo-list");
const emptyEl = document.getElementById("empty-state");
const countEl = document.getElementById("todo-count");
const statusBanner = document.getElementById("status-banner");
const filterBtns = document.querySelectorAll(".filter-btn");

/* ─── Status banner helpers ──────────────────────────────── */
function showStatus(message, type = "info") {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
}

function clearStatus() {
  statusBanner.textContent = "";
  statusBanner.className = "status-banner hidden";
}

/* ─── Render UI from `todos` array ───────────────────────── */
function renderTodos() {
  const filtered = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return Boolean(todo.completed);
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  countEl.textContent = `${activeCount} item${activeCount === 1 ? "" : "s"} left`;

  listEl.innerHTML = "";

  if (filtered.length === 0) {
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");

  filtered.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item${todo.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = Boolean(todo.completed);
    checkbox.setAttribute("aria-label", `Mark "${todo.title}" as completed`);
    checkbox.addEventListener("change", () => toggleTodo(todo.id, checkbox.checked));

    const span = document.createElement("span");
    span.className = "todo-title";
    span.textContent = todo.title;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    li.append(checkbox, span, delBtn);
    listEl.appendChild(li);
  });
}

/* ─── API calls (COMPLETE THESE IN STEP 8) ──────────────── */

// TODO 1: Fetch all todos from GET /api/todos
async function loadTodos() {
  showStatus(
    "Starter mode: complete the fetch() calls in app.js after building your Express API.",
    "info"
  );
  // Replace the code above with:
  // try {
  //   clearStatus();
  //   const res = await fetch(API_URL);
  //   if (!res.ok) throw new Error("Failed to load todos");
  //   const payload = await res.json();
  //   todos = payload.data;
  //   renderTodos();
  // } catch (err) {
  //   showStatus("Could not reach the API. Is your Express server running?", "error");
  //   console.error(err);
  // }
}

// TODO 2: Create a todo via POST /api/todos
async function createTodo(title) {
  console.log("TODO: POST", API_URL, { title });
  showStatus("Connect POST /api/todos in createTodo() to save this task.", "info");
}

// TODO 3: Toggle completion via PATCH /api/todos/:id
async function toggleTodo(id, completed) {
  console.log("TODO: PATCH", `${API_URL}/${id}`, { completed });
  showStatus("Connect PATCH /api/todos/:id in toggleTodo() to update this task.", "info");
}

// TODO 4: Delete a todo via DELETE /api/todos/:id
async function deleteTodo(id) {
  console.log("TODO: DELETE", `${API_URL}/${id}`);
  showStatus("Connect DELETE /api/todos/:id in deleteTodo() to remove this task.", "info");
}

/* ─── Event listeners (already wired for you) ────────────── */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  addBtn.disabled = true;
  await createTodo(title);
  input.value = "";
  input.focus();
  addBtn.disabled = false;
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTodos();
  });
});

// Initial load
renderTodos();
loadTodos();
