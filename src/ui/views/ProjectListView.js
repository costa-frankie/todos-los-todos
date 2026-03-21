import { renderProjectCard }    from '../components/ProjectCard.js';

export function renderProjectListView(container, store, params, app) {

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

    store.projects.forEach(project => {
        const projectTodos = store.getTodosForProject(project.id);
        const card = renderProjectCard(project, projectTodos, store, app, (projectId) => {
            app.setView('projectDetail', { projectId });
        });
        grid.appendChild(card);
    });

    const newCard = document.createElement('div');
    newCard.className = 'flex items-center justify-center gap-0.5 p-2 rounded-xl border border-dashed border-black/20 text-black/30 hover:text-black/60 hover:border-black/40 transition-colors cursor-pointer';
    newCard.innerHTML = `<span class="material-symbols-rounded text-xl leading-none">add</span><span class="text-base font-medium">New Project</span>`;
    newCard.addEventListener('click', () => app.setView('newProject'));
    grid.appendChild(newCard);
}