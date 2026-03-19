import { appState } from '../../state/AppState.js';
import { renderProjectCard } from '../components/ProjectCard.js';
import { setActiveProject } from './ProjectDetailView.js';

// Module-level refs so re-renders can unsubscribe previous handlers
let projectsChangedHandler = null;
let todosChangedHandler = null;

export function renderProjectListView(container) {
    if (projectsChangedHandler) {
        appState.channels.projectsChanged.unsubscribe(projectsChangedHandler);
        projectsChangedHandler = null;
    }
    if (todosChangedHandler) {
        appState.channels.todosChanged.unsubscribe(todosChangedHandler);
        todosChangedHandler = null;
    }

    container.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'flex flex-col gap-1';
    container.appendChild(wrapper);

    const heading = document.createElement('h1');
    heading.className = 'text-2xl font-bold shrink-0';
    heading.textContent = 'Projects';
    wrapper.appendChild(heading);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-1 gap-1 sm:grid-cols-3';
    wrapper.appendChild(grid);

    function renderGrid() {
        const projects = appState.getProjects();
        const todos    = appState.getTodos();
        const tags     = appState.getTags();

        grid.innerHTML = '';

        if (projects.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'col-span-2 sm:col-span-3 text-black/30 dark:text-white/40 text-sm mt-1';
            empty.textContent = 'No projects yet.';
            grid.appendChild(empty);
        } else {
            projects.forEach(project => {
                const projectTodos = todos.filter(t => t.projectId === project.id);
                const card = renderProjectCard(project, projectTodos, tags, (id) => {
                    setActiveProject(id);
                    appState.setView('projectDetail');
                });
                grid.appendChild(card);
            });
        }

        const newCard = document.createElement('div');
        newCard.className = 'flex items-center justify-center gap-0.5 p-2 rounded-xl border border-dashed border-black/20 dark:border-white/20 text-black/30 dark:text-white/40 hover:text-black/60 dark:hover:text-white/70 hover:border-black/20 dark:hover:border-white/40 transition-colors cursor-pointer';
        newCard.innerHTML = `<span class="material-symbols-rounded text-xl leading-none">add</span><span class="text-base font-medium">New Project</span>`;
        newCard.addEventListener('click', () => appState.setView('newProject'));
        grid.appendChild(newCard);
    }

    projectsChangedHandler = renderGrid;
    todosChangedHandler = renderGrid;
    appState.channels.projectsChanged.subscribe(projectsChangedHandler);
    appState.channels.todosChanged.subscribe(todosChangedHandler);

    renderGrid();
}
