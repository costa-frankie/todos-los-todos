import { generateId } from '../utils/idGenerator.js';

export class Tag {
    constructor({
        id = generateId(),
        title,
        createdDate = new Date().toISOString(),
    } = {}) {
        if (!title || !title.trim()) {
            throw new Error('Tag title is required');
        }

        this.id = id;
        this.title = title.trim();
        this.createdDate = createdDate;
    }

    toJSON() {
        return { ...this };
    }

    static fromJSON(data) {
        return new Tag(data);
    }
}