import { generateId } from '../utils/idGenerator.js';

export class ChecklistItem {
    constructor({
        id = generateId(),
        title,
        completed = false,
        createdDate = new Date().toISOString(),
} = {}) {
    if (!title || !title.trim()) {
        throw new Error('ChecklistItem title is required');
    }

    this.id = id;
    this.title = title.trim();
    this.completed = completed;
    this.createdDate = createdDate;
  }

  toggle() {
    this.completed = !this.completed;
  }

  toJSON() {
    return { ...this };
  }

  static fromJSON(data) {
    return new ChecklistItem(data);
  }

}
