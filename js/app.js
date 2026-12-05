
const ForgeApp = (() => {

    const viewTitles = {
        dashboard: "Dashboard",
        tasks: "Task Operations",
        habits: "Habit Operations",
        calendar: "Calendar",
        notes: "Quick Notes",
        analytics: "Analytics"
    };

    function navigateTo(target) {
        if (!viewTitles[target]) return;

        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.toggle(
                "active",
                item.dataset.view === target
            );
        });

        document.querySelectorAll(".view").forEach(view => {
            view.classList.toggle(
                "active",
                view.id === `${target}-view`
            );
        });

        const pageTitle = document.getElementById("page-title");

        if (pageTitle) {
            pageTitle.textContent = viewTitles[target];
        }

        refresh();
    }

    function setupNavigation() {
        document.querySelectorAll(".nav-item").forEach(item => {
            item.addEventListener("click", () => {
                navigateTo(item.dataset.view);
            });
        });

        document.querySelectorAll("[data-navigate]").forEach(button => {
            button.addEventListener("click", () => {
                navigateTo(button.dataset.navigate);
            });
        });

        const brandMark = document.querySelector(".brand-mark");

        if (brandMark) {
            brandMark.style.cursor = "pointer";
            brandMark.title = "Return to Dashboard";

            brandMark.addEventListener("click", () => {
                navigateTo("dashboard");
            });
        }
    }

    function updateDate() {
        const dateElement = document.getElementById("current-date");

        if (!dateElement) return;

        dateElement.textContent = new Intl.DateTimeFormat("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(new Date());
    }

    function setupProfile() {
        const profileMark = document.querySelector(".profile-mark");

        if (!profileMark) return;

        profileMark.style.cursor = "pointer";
        profileMark.title = "View profile information";
        profileMark.setAttribute("role", "button");
        profileMark.setAttribute("tabindex", "0");
        profileMark.setAttribute("aria-label", "Open profile information");

        function toggleProfile(event) {
            event.stopPropagation();

            let panel = document.getElementById("profile-popover");

            if (panel) {
                panel.remove();
                profileMark.setAttribute("aria-expanded", "false");
                return;
            }

            panel = document.createElement("div");
            panel.id = "profile-popover";

            Object.assign(panel.style, {
                position: "absolute",
                top: "65px",
                right: "0",
                zIndex: "100",
                minWidth: "190px",
                padding: "18px",
                background: "#181b22",
                border: "1px solid #292d36",
                borderRadius: "10px",
                boxShadow: "0 12px 30px rgba(0,0,0,0.4)"
            });

            const name = document.createElement("strong");
            name.textContent = "SID";
            name.style.display = "block";
            name.style.fontSize = "16px";

            const detail = document.createElement("p");
            detail.textContent = "FORGE USER";
            detail.style.color = "#a0a4ad";
            detail.style.fontSize = "11px";
            detail.style.marginTop = "5px";

            const version = document.createElement("p");
            version.textContent = "FORGE v1.0.0";
            version.style.color = "#ff3028";
            version.style.fontSize = "10px";
            version.style.marginTop = "12px";

            panel.append(name, detail, version);

            const topbarRight = profileMark.parentElement;

            if (topbarRight) {
                topbarRight.style.position = "relative";
                topbarRight.appendChild(panel);
                profileMark.setAttribute("aria-expanded", "true");
            }
        }

        profileMark.addEventListener("click", toggleProfile);

        profileMark.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleProfile(event);
            }
        });

        document.addEventListener("click", event => {
            const panel = document.getElementById("profile-popover");

            if (panel && !panel.contains(event.target)) {
                panel.remove();
                profileMark.setAttribute("aria-expanded", "false");
            }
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
        setupProfile();

        updateDate();
        setInterval(updateDate, 60000);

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
        refresh,
        navigateTo
    };

})();

document.addEventListener("DOMContentLoaded", ForgeApp.init);
