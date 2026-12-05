
const ForgeApp = (() => {

    function setupNavigation() {
        const navItems = document.querySelectorAll(".nav-item");
        const views = document.querySelectorAll(".view");

        navItems.forEach(item => {
            item.addEventListener("click", () => {
                const target = item.dataset.view;

                navItems.forEach(nav => nav.classList.remove("active"));
                views.forEach(view => view.classList.remove("active"));

                item.classList.add("active");

                const targetView = document.getElementById(`${target}-view`);

                if (targetView) {
                    targetView.classList.add("active");
                }

                refresh();
            });
        });
    }

    function setupFocus() {
        const input = document.getElementById("focus-input");
        const button = document.getElementById("save-focus");
        const display = document.getElementById("focus-display");

        if (!input || !button || !display) return;

        const savedFocus = ForgeStorage.get("focus") || "";

        input.value = savedFocus;
        display.textContent = savedFocus || "No focus set yet.";

        button.addEventListener("click", () => {
            const focus = input.value.trim();

            ForgeStorage.set("focus", focus);
            display.textContent = focus || "No focus set yet.";
        });
    }

    function setupTaskForm() {
        const form = document.getElementById("task-form");

        if (!form) return;

        form.addEventListener("submit", event => {
            event.preventDefault();

            const title = document.getElementById("task-title").value;
            const priority = document.getElementById("task-priority").value;
            const dueDate = document.getElementById("task-due-date").value;

            if (!title.trim()) return;

            ForgeTasks.add(title, priority, dueDate);

            form.reset();
            refresh();
        });
    }

    function setupHabitForm() {
        const form = document.getElementById("habit-form");

        if (!form) return;

        form.addEventListener("submit", event => {
            event.preventDefault();

            const input = document.getElementById("habit-name");

            if (!input.value.trim()) return;

            ForgeHabits.add(input.value);
            form.reset();
            refresh();
        });
    }

    function refresh() {
        ForgeTasks.render();
        ForgeHabits.render();
        ForgeNotes.render();
        ForgeCalendar.render();
        ForgeAnalytics.render();
    }

    function init() {
        ForgeStorage.load();

        setupNavigation();
        setupFocus();
        setupTaskForm();
        setupHabitForm();

        ForgeTasks.init();
        ForgeHabits.init();
        ForgeNotes.init();
        ForgeCalendar.init();
        ForgeAnalytics.init();

        refresh();

        console.log("FORGE SYSTEM INITIALIZED");
    }

    return {
        init,
        refresh
    };

})();

document.addEventListener("DOMContentLoaded", ForgeApp.init);
