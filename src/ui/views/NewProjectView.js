import { renderProjectForm } from '../components/ProjectForm.js';

export function renderNewProjectView(container) {
    container.innerHTML = '';
    renderProjectForm(container);
}
