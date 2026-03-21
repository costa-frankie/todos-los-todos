import { renderTodoForm } from '../components/TodoForm.js';

export function renderNewTodoView(container, store, params, app) {
    container.innerHTML = '';
    renderTodoForm(container, store, app);
}