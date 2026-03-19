import { generateId } from '../utils/idGenerator.js';

export function createTag({
    id = generateId(),
    title,
    description = '',
    color = 'tag--default',
    createdDate = new Date().toISOString(),
  } = {}) {
    if (!title || !title.trim()) {
      throw new Error('Tag title is required');
    }

    return {
      id,
      title: title.trim(),
      description,
      color,
      createdDate,
    };
  }