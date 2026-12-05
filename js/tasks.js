
/* =========================================
   FORGE | TASK MANAGEMENT ENGINE
   Version 1.0.0
========================================= */

const ForgeTasks = (() => {

  // ---------- DATA ----------

  function getAll() {
    return ForgeStorage.get("tasks") || [];
  }

  function save(tasks) {
    return ForgeStorage.set("tasks", tasks);
  }

  function generateId() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  // ---------- CREATE TASK ----------

  function add(title, priority = "normal", dueDate = "") {
    const cleanTitle = String(title).trim();

    if (!cleanTitle) {
      return false;
    }

    if (!["normal", "high", "critical"].includes(priority)) {
      priority = "normal";
    }

    const tasks = getAll();

    const task = {
      id: generateId(),
      title: cleanTitle,
      priority,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    tasks.unshift(task);

    save(tasks);
    render();

    return task;
  }

  // ---------- UPDATE TASK ----------

  function toggle(id) {
    const tasks = getAll();
    const task = tasks.find(item => item.id === id);

    if (!task) return false;

    task.completed = !task.completed;

    task.completedAt = task.completed
      ? new Date().toISOString()
      : null;

    save(tasks);
    render();

    return true;
  }

  // ---------- DELETE TASK ----------

  function remove(id) {
    const tasks = getAll();
    const updated = tasks.filter(task => task.id !== id);

    if (updated.length === tasks.length) {
      return false;
    }

    save(updated);
    render();

    return true;
  }

  // ---------- GET STATISTICS ----------

  function getStats() {
    const tasks = getAll();

    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const rate = total === 0
      ? 0
      : Math.round((completed / total) * 100);

    return {
      total,
      completed,
      pending,
      rate
    };
  }

  // ---------- FORMAT DEADLINES ----------

  function formatDate(dateString) {
    if (!dateString) return "No deadline";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });
  }

  // ---------- CREATE TASK ELEMENT ----------

  function createTaskElement(task) {
    const item = document.createElement("div");

    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Complete ${task.title}`);

    checkbox.addEventListener("change", () => {
      toggle(task.id);
    });

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    priority.className = `priority-badge priority-${task.priority}`;
    priority.textContent = task.priority;

    const deadline = document.createElement("span");
    deadline.textContent = `Due: ${formatDate(task.dueDate)}`;

    meta.append(priority, deadline);
    info.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const deleteButton = document.createElement("button");
    deleteButton.className = "task-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "DELETE";
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);

    deleteButton.addEventListener("click", () => {
      if (confirm(`Delete "${task.title}"?`)) {
        remove(task.id);
      }
    });

    actions.append(deleteButton);
    item.append(checkbox, info, actions);

    return item;
  }

  // ---------- RENDER TASK LIST ----------

  function renderList(containerId, tasks) {
    const container = document.getElementById(containerId);

    if (!container) return;

    container.replaceChildren();

    if (tasks.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No tasks found. Add your first task.";
      container.append(empty);
      return;
    }

    tasks.forEach(task => {
      container.append(createTaskElement(task));
    });
  }

  // ---------- RENDER ALL TASK VIEWS ----------

  function render() {
    const tasks = getAll();

    const sorted = [...tasks].sort((a, b) => {
      if (a.completed !== b.completed) {
        return Number(a.completed) - Number(b.completed);
      }

      const priorityOrder = {
        critical: 0,
        high: 1,
        normal: 2
      };

      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    const today = new Date().toLocaleDateString("en-CA");

    const todaysTasks = sorted.filter(task =>
      !task.dueDate || task.dueDate <= today
    );

    renderList("all-task-list", sorted);
    renderList("dashboard-task-list", todaysTasks.slice(0, 6));

    const stats = getStats();

    const totalElement = document.getElementById("total-tasks");
    const completedElement = document.getElementById("completed-tasks");
    const rateElement = document.getElementById("completion-rate");
    const countElement = document.getElementById("task-count");

    if (totalElement) totalElement.textContent = stats.total;
    if (completedElement) completedElement.textContent = stats.completed;
    if (rateElement) rateElement.textContent = `${stats.rate}%`;
    if (countElement) countElement.textContent = `${stats.total} TASKS`;
  }

  // ---------- INITIALIZE ----------

  function init() {
    render();
  }

  return {
    add,
    toggle,
    remove,
    getAll,
    getStats,
    render,
    init
  };

})();
