import { generateId } from '../utils/idGenerator.js';

export function createChecklistItem({
  id = generateId(),
  title,
  completed = false,
  createdDate = new Date().toISOString(),
} = {}) {
  if (!title || !title.trim()) {
    throw new Error('ChecklistItem title is required');
  }

  return {
    id,
    title: title.trim(),
    completed,
    createdDate,
  };
}
