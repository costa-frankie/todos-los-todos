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

export const StorageService = {
    async loadAll() {
        return Promise.resolve({
            todos:      load(KEYS.todos),
            projects:   load(KEYS.projects),
            tags:       load(KEYS.tags),
        });
    },

    async saveAll({ todos, projects, tags }) {
        save(KEYS.todos, todos);            
        save(KEYS.projects, projects);            
        save(KEYS.tags, tags);
        return Promise.resolve();            
    },
    
    async clearAll() {
        Object.values(KEYS).forEach(key => localStorage.removeItem(key));
        return Promise.resolve();
    },
};