import { isPast, isToday, parseISO } from 'date-fns';
import { generateId } from '../utils/idGenerator.js';
import { DEFAULT_PROJECT_ID } from '../constants.js';
import { ChecklistItem } from './ChecklistItem.js';

export class Todo { 
    constructor({
        id = generateId(),
        title,
        description = '',
        dueDate = null,
        priority = 'medium',
        status = 'todo',
        checklist = [],

        tags = [],
        completedDate = null,
        projectId = DEFAULT_PROJECT_ID,
        createdDate = new Date().toISOString(),
    } = {}) {
        if (!title || !title.trim()) {
        throw new Error('Todo title is required');
        }

        this.id = id;
        this.title = title.trim();
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.status = status;
        this.checklist = checklist;
        this.tags = tags;
        this.completedDate = completedDate;
        this.createdDate = createdDate;
        this.projectId = projectId;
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

    isOverDue() {
        if (!this.dueDate || this.isComplete()) return false; 
        const date = parseISO(this.dueDate);
        return isPast(date) && !isToday(date);
    }

    isDueToday() {
        if (!this.dueDate) return false; 
        return isToday(parseISO(this.dueDate));
    }

    toJSON() {
        return { ...this };
    }

    static fromJSON(data) {
        return new Todo({
            ...data,
            checklist: (data.checklist ?? []).map(item => ChecklistItem.fromJSON(item)),
        });
    }
}
