
const ForgeAnalytics = (() => {

    function getTaskStats() {
        const tasks = ForgeTasks.getAll();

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

    function getHabitStats() {
        const habits = ForgeHabits.getAll();

        const total = habits.length;

        const completed = habits.filter(habit =>
            ForgeHabits.isCompletedToday(habit)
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

    function getNoteStats() {
        return {
            total: ForgeNotes.getAll().length
        };
    }

    function getOverview() {
        return {
            tasks: getTaskStats(),
            habits: getHabitStats(),
            notes: getNoteStats()
        };
    }

    function updateText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    function createStatCard(label, value, description) {
        const card = document.createElement("div");
        card.className = "analytics-card";

        const heading = document.createElement("span");
        heading.className = "analytics-label";
        heading.textContent = label;

        const number = document.createElement("strong");
        number.className = "analytics-value";
        number.textContent = value;

        const detail = document.createElement("span");
        detail.className = "analytics-description";
        detail.textContent = description;

        card.append(heading, number, detail);

        return card;
    }

    function render() {
        const stats = getOverview();

        updateText("analytics-total", stats.tasks.total);
        updateText("analytics-completed", stats.tasks.completed);
        updateText("analytics-pending", stats.tasks.pending);
        updateText("analytics-rate", `${stats.tasks.rate}%`);

        const container = document.getElementById("analytics-overview");

        if (!container) return;

        container.replaceChildren();

        container.append(
            createStatCard(
                "TASK COMPLETION",
                `${stats.tasks.rate}%`,
                `${stats.tasks.completed} of ${stats.tasks.total} tasks completed`
            ),
            createStatCard(
                "HABIT CONSISTENCY",
                `${stats.habits.rate}%`,
                `${stats.habits.completed} of ${stats.habits.total} habits completed today`
            ),
            createStatCard(
                "PENDING TASKS",
                stats.tasks.pending,
                "Tasks still awaiting completion"
            ),
            createStatCard(
                "NOTES CREATED",
                stats.notes.total,
                "Ideas and information captured"
            )
        );
    }

    function init() {
        render();
    }

    return {
        getOverview,
        render,
        init
    };

})();
