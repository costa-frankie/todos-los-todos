import { generateId } from '../utils/idGenerator.js';
import { DEFAULT_PROJECT_ID } from '../constants.js';

export class Project {
    constructor({
        id = generateId(),
        title,
        description = '',
        dueDate = null,
        priority = 'medium',
        status = 'todo',
        tags = [],
        completedDate = null,
        createdDate = new Date().toISOString(),
    } = {}) {
        if (!title || !title.trim()) {
            throw new Error('Project title is required');
        }

        this.id = id;
        this.title = title.trim();
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.status = status;
        this.tags = tags;
        this.completedDate = completedDate;
        this.createdDate = createdDate;
    }

    isDefault() {
        return this.id === DEFAULT_PROJECT_ID;
    }

    complete() {
        this.status = 'done';
        this.completedDate = new Date().toISOString();
    }

    reopen() {
        this.status = 'todo';
        this.completedDate = null;
    }

    toggleComplete() {
        this.status === 'done' ? this.reopen() : this.complete();
    }

    isComplete() {
        return this.status === 'done';
    }

    toJSON() {
        return { ...this };
    }

    static fromJSON(data) {
        return new Project(data);
    }

    static createDefault() {
        return new Project({
            id: DEFAULT_PROJECT_ID,
            title: 'My Todos',
        });
    }
}
