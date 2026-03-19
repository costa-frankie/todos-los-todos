import { generateId } from '../utils/idGenerator.js';

export function createProject({
    id = generateId(),
    title,
    description = '',
    dueDate = null,
    priority = 'medium',
    status = 'todo',
    checklist = [],
    tags = [],
    completedDate = null,
    createdDate = new Date().toISOString(),
  } = {}) {
    if (!title || !title.trim()) {
      throw new Error('Project title is required');
    }

    return {
      id,
      title: title.trim(),
      description,
      dueDate,
      priority,
      status,
      checklist,
      tags,
      completedDate,
      createdDate,
    };
  }