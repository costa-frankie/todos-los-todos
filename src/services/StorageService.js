const KEYS = {
    todos:      'todos-los-todos:todos',
    projects:   'todos-los-todos:projects',
    tags:       'todos-los-todos:tags',
};

function load(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? [];
    } catch {
        return [];
    }
}

function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function loadAll() {
    return Promise.resolve({
        todos:      load(KEYS.todos),
        projects:   load(KEYS.projects),
        tags:       load(KEYS.tags),
    });
}

function saveTodos(todos)       { return Promise.resolve(save(KEYS.todos, todos)); }
function saveProjects(projects) { return Promise.resolve(save(KEYS.projects, projects)); }
function saveTags(tags)         { return Promise.resolve(save(KEYS.tags, tags)); }

function clearAll() {
    return Promise.resolve(Object.values(KEYS).forEach(k => localStorage.removeItem(k)));
}

function init(appState) {
    appState.channels.todosChanged.subscribe(saveTodos);
    appState.channels.projectsChanged.subscribe(saveProjects);
    appState.channels.tagsChanged.subscribe(saveTags);
}

export const StorageService = {
    loadAll,
    saveTodos,
    saveProjects,
    saveTags,
    clearAll,
    init
};