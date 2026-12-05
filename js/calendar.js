
const ForgeCalendar = (() => {
    let currentDate = new Date();

    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    function getTasksForDate(dateString) {
        if (typeof ForgeTasks === "undefined") return [];

        return ForgeTasks.getAll().filter(task =>
            task.dueDate === dateString
        );
    }

    function formatDate(year, month, day) {
        const date = new Date(year, month, day);
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");

        return `${y}-${m}-${d}`;
    }

    function render() {
        const grid = document.getElementById("calendar-grid");
        const monthLabel = document.getElementById("calendar-month");

        if (!grid || !monthLabel) return;

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        monthLabel.textContent = `${monthNames[month]} ${year}`;
        grid.replaceChildren();

        const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

        weekdays.forEach(day => {
            const heading = document.createElement("div");
            heading.className = "calendar-weekday";
            heading.textContent = day;
            grid.appendChild(heading);
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const previousMonthDays = new Date(year, month, 0).getDate();

        const today = new Date();
        const todayString = formatDate(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

        for (let i = 0; i < totalCells; i++) {
            const dayElement = document.createElement("div");
            dayElement.className = "calendar-day";

            let day;
            let dateString;
            let isCurrentMonth = true;

            if (i < firstDay) {
                day = previousMonthDays - firstDay + i + 1;
                dateString = formatDate(year, month - 1, day);
                isCurrentMonth = false;
                dayElement.classList.add("other-month");
            } else if (i >= firstDay + daysInMonth) {
                day = i - firstDay - daysInMonth + 1;
                dateString = formatDate(year, month + 1, day);
                isCurrentMonth = false;
                dayElement.classList.add("other-month");
            } else {
                day = i - firstDay + 1;
                dateString = formatDate(year, month, day);
            }

            if (dateString === todayString) {
                dayElement.classList.add("today");
            }

            const number = document.createElement("span");
            number.className = "calendar-day-number";
            number.textContent = day;
            dayElement.appendChild(number);

            const tasks = getTasksForDate(dateString);

            if (tasks.length > 0) {
                const count = document.createElement("span");
                count.className = "calendar-task-count";
                count.textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"}`;
                dayElement.appendChild(count);

                const preview = document.createElement("div");
                preview.className = "calendar-task-preview";

                tasks.slice(0, 2).forEach(task => {
                    const taskLabel = document.createElement("div");
                    taskLabel.className = "calendar-task-label";
                    taskLabel.textContent = task.title;
                    preview.appendChild(taskLabel);
                });

                if (tasks.length > 2) {
                    const more = document.createElement("span");
                    more.className = "calendar-more";
                    more.textContent = `+${tasks.length - 2} more`;
                    preview.appendChild(more);
                }

                dayElement.appendChild(preview);
            }

            if (!isCurrentMonth) {
                dayElement.setAttribute("aria-hidden", "true");
            }

            grid.appendChild(dayElement);
        }
    }

    function previousMonth() {
        currentDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - 1,
            1
        );

        render();
    }

    function nextMonth() {
        currentDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            1
        );

        render();
    }

    function init() {
        document.getElementById("calendar-prev")
            ?.addEventListener("click", previousMonth);

        document.getElementById("calendar-next")
            ?.addEventListener("click", nextMonth);

        render();
    }

    return {
        render,
        previousMonth,
        nextMonth,
        init
    };
})();
