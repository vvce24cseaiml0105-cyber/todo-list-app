// Simple to-do list. Tasks are saved in the browser's localStorage.
const STORAGE_KEY = "todo-list-app.tasks";

let tasks = load();
let filter = "all";

const form = document.getElementById("add-form");
const input = document.getElementById("new-task");
const list = document.getElementById("list");
const count = document.getElementById("count");

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Storage may be blocked (private mode); the app still works for this session.
  }
}

function render() {
  const visible = tasks.filter((t) =>
    filter === "active" ? !t.done : filter === "done" ? t.done : true
  );

  list.innerHTML = "";
  if (visible.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = filter === "done" ? "Nothing completed yet." : "No tasks here. Add one above!";
    list.appendChild(li);
  }

  for (const task of visible) {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const box = document.createElement("input");
    box.type = "checkbox";
    box.id = "t-" + task.id;
    box.checked = task.done;
    box.addEventListener("change", () => toggle(task.id));

    const label = document.createElement("label");
    label.htmlFor = box.id;
    label.textContent = task.text; // textContent: never interpret user text as HTML

    const del = document.createElement("button");
    del.className = "delete";
    del.title = "Delete";
    del.textContent = "×";
    del.addEventListener("click", () => remove(task.id));

    li.append(box, label, del);
    list.appendChild(li);
  }

  const left = tasks.filter((t) => !t.done).length;
  count.textContent = `${left} task${left === 1 ? "" : "s"} left`;
}

function add(text) {
  tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, done: false });
  save();
  render();
}

function toggle(id) {
  const t = tasks.find((t) => t.id === id);
  if (t) t.done = !t.done;
  save();
  render();
}

function remove(id) {
  tasks = tasks.filter((t) => t.id !== id);
  save();
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (text) add(text);
  input.value = "";
  input.focus();
});

document.querySelectorAll(".filters button").forEach((btn) =>
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    document.querySelectorAll(".filters button").forEach((b) => b.classList.toggle("active", b === btn));
    render();
  })
);

document.getElementById("clear-done").addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  save();
  render();
});

render();
