
const ForgeNotes = (() => {
    let editingId = null;

    function generateId() {
        if (crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }

    function getAll() {
        return ForgeStorage.get("notes") || [];
    }

    function save(notes) {
        ForgeStorage.set("notes", notes);
    }

    function add(title, content) {
        const cleanTitle = title.trim();
        const cleanContent = content.trim();

        if (!cleanTitle || !cleanContent) return;

        const notes = getAll();

        notes.unshift({
            id: generateId(),
            title: cleanTitle,
            content: cleanContent,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });

        save(notes);
        render();
    }

    function update(id, title, content) {
        const notes = getAll();
        const note = notes.find(item => item.id === id);

        if (!note) return;

        const cleanTitle = title.trim();
        const cleanContent = content.trim();

        if (!cleanTitle || !cleanContent) return;

        note.title = cleanTitle;
        note.content = cleanContent;
        note.updatedAt = new Date().toISOString();

        save(notes);
        render();
    }

    function remove(id) {
        const notes = getAll().filter(note => note.id !== id);
        save(notes);
        render();
    }

    function formatDate(dateString) {
        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) return "Recently";

        return date.toLocaleDateString(undefined, {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function render() {
        const container = document.getElementById("notes-grid");
        if (!container) return;

        const notes = getAll();
        container.replaceChildren();

        if (notes.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "No notes yet. Capture your first idea.";
            container.appendChild(empty);
            return;
        }

        notes.forEach(note => {
            const card = document.createElement("article");
            card.className = "note-card";

            const header = document.createElement("div");
            header.className = "note-card-header";

            const title = document.createElement("h3");
            title.textContent = note.title;

            const date = document.createElement("span");
            date.className = "note-date";
            date.textContent = formatDate(note.updatedAt || note.createdAt);

            header.append(title, date);

            const content = document.createElement("p");
            content.className = "note-content";
            content.textContent = note.content;

            const actions = document.createElement("div");
            actions.className = "note-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "text-button";
            editButton.textContent = "EDIT";
            editButton.addEventListener("click", () => startEditing(note));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "note-delete";
            deleteButton.textContent = "DELETE";
            deleteButton.addEventListener("click", () => {
                if (confirm("Delete this note?")) {
                    remove(note.id);
                }
            });

            actions.append(editButton, deleteButton);
            card.append(header, content, actions);
            container.appendChild(card);
        });
    }

    function startEditing(note) {
        const titleInput = document.getElementById("note-title");
        const contentInput = document.getElementById("note-content");
        const submitButton = document.querySelector(
            '#note-form button[type="submit"]'
        );

        if (!titleInput || !contentInput || !submitButton) return;

        editingId = note.id;

        titleInput.value = note.title;
        contentInput.value = note.content;
        submitButton.textContent = "UPDATE NOTE";

        let cancelButton = document.getElementById("cancel-note-edit");

        if (!cancelButton) {
            cancelButton = document.createElement("button");
            cancelButton.id = "cancel-note-edit";
            cancelButton.type = "button";
            cancelButton.className = "text-button";
            cancelButton.textContent = "CANCEL";
            submitButton.insertAdjacentElement("afterend", cancelButton);

            cancelButton.addEventListener("click", cancelEditing);
        }

        titleInput.focus();
    }

    function cancelEditing() {
        editingId = null;

        const form = document.getElementById("note-form");
        if (!form) return;

        form.reset();

        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton) submitButton.textContent = "SAVE NOTE +";

        document.getElementById("cancel-note-edit")?.remove();
    }

    function init() {
        const form = document.getElementById("note-form");
        const titleInput = document.getElementById("note-title");
        const contentInput = document.getElementById("note-content");

        if (!form || !titleInput || !contentInput) return;

        form.addEventListener("submit", event => {
            event.preventDefault();

            const title = titleInput.value;
            const content = contentInput.value;

            if (!title.trim() || !content.trim()) return;

            if (editingId) {
                update(editingId, title, content);
                cancelEditing();
            } else {
                add(title, content);
                form.reset();
            }
        });

        render();
    }

    return {
        add,
        update,
        remove,
        getAll,
        render,
        init
    };
})();
