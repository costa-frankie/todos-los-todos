import { renderTodoForm } from '../components/TodoForm.js';

export function renderNewTodoView(container) {
    container.innerHTML = '';
    renderTodoForm(container);
}