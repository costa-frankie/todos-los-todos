import { renderProjectForm } from '../components/ProjectForm.js';

export function renderNewProjectView(container, store, params, app) {
    container.innerHTML = '';
    renderProjectForm(container, store, app);
}
