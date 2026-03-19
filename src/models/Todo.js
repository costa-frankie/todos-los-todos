import { generateId } from '../utils/idGenerator.js';

export function createTodo({
    id = generateId(),
    title,
    description = '',
    dueDate = null,
    priority = 'medium',
    status = 'todo',
    checklist = [],
    tags = [],
    completedDate = null,
    projectId = 'default',
    createdDate = new Date().toISOString(),
  } = {}) {
    if (!title || !title.trim()) {
      throw new Error('Todo title is required');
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
      projectId,
      createdDate,
    };
  }