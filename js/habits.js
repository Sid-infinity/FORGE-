
/* =========================================
   FORGE | HABIT TRACKING ENGINE
   Version 1.0.0
========================================= */

const ForgeHabits = (() => {

  // ---------- DATA ----------

  function getAll() {
    return ForgeStorage.get("habits") || [];
  }

  function save(habits) {
    return ForgeStorage.set("habits", habits);
  }

  function generateId() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function getPreviousDay(dateString) {
    const date = new Date(`${dateString}T12:00:00`);
    date.setDate(date.getDate() - 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // ---------- CREATE HABIT ----------

  function add(name) {
    const cleanName = String(name).trim();

    if (!cleanName) return false;

    const habits = getAll();

    const habit = {
      id: generateId(),
      name: cleanName,
      createdAt: new Date().toISOString(),
      history: []
    };

    habits.push(habit);

    save(habits);
    render();

    return habit;
  }

  // ---------- CHECK IN / UNCHECK ----------

  function toggle(id) {
    const habits = getAll();
    const habit = habits.find(item => item.id === id);

    if (!habit) return false;

    const today = getToday();

    const alreadyCompleted = habit.history.includes(today);

    if (alreadyCompleted) {
      habit.history = habit.history.filter(
        date => date !== today
      );
    } else {
      habit.history.push(today);
    }

    habit.history.sort();

    save(habits);
    render();

    return true;
  }

  // ---------- DELETE HABIT ----------

  function remove(id) {
    const habits = getAll();
    const updated = habits.filter(habit => habit.id !== id);

    if (updated.length === habits.length) {
      return false;
    }

    save(updated);
    render();

    return true;
  }

  // ---------- CHECK TODAY'S STATUS ----------

  function isCompletedToday(habit) {
    return habit.history.includes(getToday());
  }

  // ---------- CALCULATE STREAK ----------

  function getStreak(habit) {
    const completedDates = new Set(habit.history);
    const today = getToday();

    let currentDate = completedDates.has(today)
      ? today
      : getPreviousDay(today);

    if (!completedDates.has(currentDate)) {
      return 0;
    }

    let streak = 0;

    while (completedDates.has(currentDate)) {
      streak++;

      currentDate = getPreviousDay(currentDate);
    }

    return streak;
  }

  // ---------- STATISTICS ----------

  function getStats() {
    const habits = getAll();

    const total = habits.length;

    const completed = habits.filter(
      isCompletedToday
    ).length;

    const rate = total === 0
      ? 0
      : Math.round((completed / total) * 100);

    return {
      total,
      completed,
      pending: total - completed,
      rate
    };
  }

  // ---------- CREATE HABIT ELEMENT ----------

  function createHabitElement(habit) {
    const item = document.createElement("div");
    item.className = "habit-item";

    const completed = isCompletedToday(habit);

    const checkButton = document.createElement("button");
    checkButton.type = "button";
    checkButton.className = `habit-check${completed ? " checked" : ""}`;
    checkButton.textContent = completed ? "✓" : "";
    checkButton.setAttribute(
      "aria-label",
      completed ? `Undo ${habit.name} check-in` : `Complete ${habit.name}`
    );

    checkButton.addEventListener("click", () => {
      toggle(habit.id);
    });

    const info = document.createElement("div");
    info.className = "habit-info";

    const name = document.createElement("div");
    name.className = "habit-name";
    name.textContent = habit.name;

    const streak = document.createElement("div");
    streak.className = "habit-streak";
    streak.textContent = `🔥 ${getStreak(habit)} day streak`;

    info.append(name, streak);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "habit-delete";
    deleteButton.textContent = "✕";
    deleteButton.setAttribute("aria-label", `Delete ${habit.name}`);

    deleteButton.addEventListener("click", () => {
      if (confirm(`Delete habit "${habit.name}" and its history?`)) {
        remove(habit.id);
      }
    });

    item.append(checkButton, info, deleteButton);

    return item;
  }

  // ---------- RENDER ----------

  function renderList(containerId, habits) {
    const container = document.getElementById(containerId);

    if (!container) return;

    container.replaceChildren();

    if (habits.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No habits configured yet.";
      container.append(empty);
      return;
    }

    habits.forEach(habit => {
      container.append(createHabitElement(habit));
    });
  }

  function render() {
    const habits = getAll();

    renderList("all-habit-list", habits);
    renderList("dashboard-habit-list", habits.slice(0, 6));

    const stats = getStats();

    const completedElement = document.getElementById("habits-completed");

    if (completedElement) {
      completedElement.textContent = stats.completed;
    }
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
    getStreak,
    isCompletedToday,
    render,
    init
  };

})();
