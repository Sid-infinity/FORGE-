
/* =========================================
   FORGE | STORAGE ENGINE
   Version 1.0.0
========================================= */

const ForgeStorage = (() => {
  const STORAGE_KEY = "forge_data_v1";

  const DEFAULT_DATA = {
    version: 1,
    focus: "",
    tasks: [],
    habits: [],
    notes: [],
    settings: {
      theme: "dark"
    }
  };

  let data = null;

  // Create a safe copy of default data.
  function getDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  // Validate and normalize loaded data.
  function normalizeData(value) {
    const defaults = getDefaults();

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return defaults;
    }

    return {
      ...defaults,
      ...value,
      version: 1,
      focus: typeof value.focus === "string" ? value.focus : "",
      tasks: Array.isArray(value.tasks) ? value.tasks : [],
      habits: Array.isArray(value.habits) ? value.habits : [],
      notes: Array.isArray(value.notes) ? value.notes : [],
      settings: {
        ...defaults.settings,
        ...(value.settings && typeof value.settings === "object"
          ? value.settings
          : {})
      }
    };
  }

  // Load application data from LocalStorage.
  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        data = getDefaults();
        save();
        return data;
      }

      data = normalizeData(JSON.parse(saved));
      save();

      return data;
    } catch (error) {
      console.error("FORGE: Unable to load saved data.", error);

      data = getDefaults();
      return data;
    }
  }

  // Save the complete application state.
  function save() {
    if (!data) {
      data = getDefaults();
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("FORGE: Unable to save data.", error);
      return false;
    }
  }

  // Return the complete application state.
  function getAll() {
    if (!data) {
      load();
    }

    return data;
  }

  // Read one data category.
  function get(key) {
    if (!data) {
      load();
    }

    if (!Object.prototype.hasOwnProperty.call(data, key)) {
      return undefined;
    }

    return data[key];
  }

  // Update one data category.
  function set(key, value) {
    if (!data) {
      load();
    }

    if (!Object.prototype.hasOwnProperty.call(data, key)) {
      console.warn(`FORGE: Unknown storage category "${key}".`);
      return false;
    }

    data[key] = value;
    return save();
  }

  // Export a complete backup.
  function exportData() {
    if (!data) {
      load();
    }

    const backup = {
      ...data,
      exportedAt: new Date().toISOString(),
      application: "FORGE"
    };

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `forge-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  // Import a previously exported backup.
  function importData(file) {
    return new Promise((resolve, reject) => {
      if (!file || file.type !== "application/json") {
        reject(new Error("Please select a valid JSON backup file."));
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);

          if (
            !imported ||
            typeof imported !== "object" ||
            Array.isArray(imported) ||
            imported.application !== "FORGE" ||
            !Array.isArray(imported.tasks) ||
            !Array.isArray(imported.habits) ||
            !Array.isArray(imported.notes)
          ) {
            throw new Error("This file is not a valid FORGE backup.");
          }

          data = normalizeData(imported);

          if (!save()) {
            throw new Error("Unable to save imported data.");
          }

          resolve(data);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => {
        reject(new Error("Unable to read the selected file."));
      };

      reader.readAsText(file);
    });
  }

  // Remove all saved application data.
  function reset() {
    data = getDefaults();

    if (!save()) {
      return false;
    }

    return true;
  }

  return {
    load,
    save,
    getAll,
    get,
    set,
    exportData,
    importData,
    reset
  };
})();

// Load saved data when the application starts.
ForgeStorage.load();
