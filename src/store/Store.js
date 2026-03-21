import { Todo } from '../models/Todo.js';
import { Project } from '../models/Project.js';
import { Tag } from '../models/Tag.js';
import { StorageService } from '../services/StorageService.js';
import { DEFAULT_PROJECT_ID } from '../constants.js';

export class Store {
    constructor() {
        this.todos = [];
        this.projects = [];
        this.tags = [];
    }

    async load() {
        const data = await StorageService.loadAll();

        this.todos = data.todos.map(Todo.fromJSON);
        this.projects = data.projects.map(Project.fromJSON);
        this.tags = data.tags.map(Tag.fromJSON);

        this._ensureDefaultProject();
    }

    _ensureDefaultProject() {
        const exists = this.projects.some(p => p.id === DEFAULT_PROJECT_ID);
        if (!exists) {
            this.projects.unshift(Project.createDefault());
        }
    }

    save() {
        StorageService.saveAll({
            todos: this.todos.map(todo => todo.toJSON()),
            projects: this.projects.map(project => project.toJSON()),
            tags: this.tags.map(tag => tag.toJSON()),
        })
    }

    // TODOS

    addTodo(todo) {
        this.todos.push(todo);
    }

    getTodo(id) {
        return this.todos.find(t => t.id === id);
    }

    updateTodo(id, changes) {
        const todo = this.getTodo(id);
        if (todo) Object.assign(todo, changes);
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
    }

    getTodosForProject(projectId) {
        return this.todos.filter(t => t.projectId === projectId);
    }

    // Projects

    addProject(project) {
        this.projects.push(project);
    }

    getProject(id) {
        return this.projects.find(p=> p.id === id);
    }

    updateProject(id, changes) {
        const project = this.getProject(id);
        if (project) Object.assign(project, changes);
    }

    deleteProjectMoveTodos(projectId) {
        this.todos.forEach(todo => {
            if (todo.projectId === projectId) todo.projectId = DEFAULT_PROJECT_ID;
        });
        this.projects = this.projects.filter(p => p.id !== projectId);
    }

    deleteProjectAndTodos(projectId) {
        this.todos = this.todos.filter(t => t.projectid !== projectId);
        this.projects = this.projects.filter(p => p.id !== projectId);
    }

    // Tags

    addTag(tag) {
        this.tags.push(tag);
    }

    getTag(id) {
        return this.tags.find(t => t.id === id);
    }

    updateTag(id, changes) {
        const tag = this.getTag(id);
        if (tag) Object.assign(tag, changes);
    }

    deleteTag(id) {
        this.todos.forEach(todo => {
            todo.tags = todo.tags.filter(tagId => tagId !== id);
        });
        this.tags = this.tags.filter(t => t.id !== id);
    }

}