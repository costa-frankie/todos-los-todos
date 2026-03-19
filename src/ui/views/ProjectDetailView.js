import { appState } from '../../state/AppState.js';
import { renderTodoCard } from '../components/TodoCard.js';
import { renderTodoDetail } from '../components/TodoDetail.js';
import { renderProjectDetail } from '../components/ProjectDetail.js';

let _projectId = null;
let todosChangedHandler = null;

export function setActiveProject(id) {
    _projectId = id;
}

export function renderProjectDetailView(container) {
    if (todosChangedHandler) {
        appState.channels.todosChanged.unsubscribe(todosChangedHandler);
        todosChangedHandler = null;
    }

    container.innerHTML = '';

    const project = appState.getProjects().find(p => p.id === _projectId);
    if (!project) {
        container.innerHTML = `<p class="text-black/30 dark:text-white/40 text-sm">Project not found.</p>`;
        return;
    }

    let selectedTodoId = null;
    let isEditingProject = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'flex gap-1 h-full';
    container.appendChild(wrapper);

    const listCol = document.createElement('div');
    listCol.className = 'flex-1 min-w-0 flex flex-col';
    wrapper.appendChild(listCol);

    const detailCol = document.createElement('div');
    detailCol.className = 'hidden';
    wrapper.appendChild(detailCol);

    const header = document.createElement('div');
    header.className = 'flex items-center gap-0.5 shrink-0';

    const backBtn = document.createElement('button');
    backBtn.className = 'material-symbols-rounded text-black/50 dark:text-white/60 hover:text-black/80 dark:hover:text-white transition-colors';
    backBtn.textContent = 'arrow_back';
    backBtn.addEventListener('click', () => appState.setView('projects'));

    const heading = document.createElement('h1');
    heading.className = 'text-2xl font-bold flex-1 truncate';
    heading.textContent = project.title;

    const editBtn = document.createElement('button');
    editBtn.className = 'material-symbols-rounded text-black/30 dark:text-white/40 hover:text-black/80 dark:hover:text-white transition-colors shrink-0';
    editBtn.textContent = 'edit';
    editBtn.addEventListener('click', () => openProjectEdit());

    header.append(backBtn, heading, editBtn);
    listCol.appendChild(header);

    const descEl = document.createElement('p');
    descEl.className = 'text-sm text-black/50 dark:text-white/60';
    descEl.textContent = project.description ?? '';
    if (!project.description) descEl.classList.add('hidden');
    listCol.appendChild(descEl);


    const list = document.createElement('div');
    list.className = 'flex flex-col gap-0.5 overflow-y-auto';
    listCol.appendChild(list);

    function updateLayout() {
        if (selectedTodoId || isEditingProject) {
            listCol.className = 'hidden lg:flex lg:flex-1 lg:min-w-0 lg:flex-col';
            detailCol.className = 'flex-1 flex flex-col overflow-y-auto lg:flex-none lg:w-[24rem] lg:border-l lg:border-black/10 lg:dark:border-white/10 lg:pl-1';
        } else {
            listCol.className = 'flex-1 min-w-0 flex flex-col';
            detailCol.className = 'hidden';
        }
    }

    function renderList() {
        const todos = appState.getTodos().filter(t => t.projectId === _projectId);
        const tags  = appState.getTags();

        list.innerHTML = '';

        if (todos.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'text-black/30 dark:text-white/40 text-sm mt-1';
            empty.textContent = 'No todos in this project yet.';
            list.appendChild(empty);
            return;
        }

        todos.forEach(todo => {
            const card = renderTodoCard(todo, tags, () => selectTodo(todo.id));
            if (todo.id === selectedTodoId) card.classList.add('ring-1', 'ring-black/20', 'dark:ring-white/30');
            list.appendChild(card);
        });
    }

    function renderDetail() {
        const todo = appState.getTodos().find(t => t.id === selectedTodoId);
        if (!todo) { closeDetail(); return; }
        detailCol.innerHTML = '';
        detailCol.appendChild(renderTodoDetail(todo, {
            onClose: closeDetail,
            onDelete: closeDetail,
        }));
    }

    function selectTodo(todoId) {
        isEditingProject = false;
        selectedTodoId = todoId;
        updateLayout();
        renderDetail();
        renderList();
    }

    function closeDetail() {
        selectedTodoId = null;
        detailCol.innerHTML = '';
        updateLayout();
        renderList();
    }

    function openProjectEdit() {
        selectedTodoId = null;
        isEditingProject = true;
        updateLayout();
        detailCol.innerHTML = '';
        const p = appState.getProjects().find(pr => pr.id === _projectId) ?? project;
        detailCol.appendChild(renderProjectDetail(p, { onClose: closeProjectEdit }));
    }

    function closeProjectEdit() {
        isEditingProject = false;
        detailCol.innerHTML = '';
        updateLayout();
        const updated = appState.getProjects().find(p => p.id === _projectId);
        if (updated) {
            heading.textContent = updated.title;
            descEl.textContent = updated.description ?? '';
            descEl.classList.toggle('hidden', !updated.description);
        }
    }

    todosChangedHandler = () => {
        renderList();
        if (!selectedTodoId) return;
        const exists = appState.getTodos().some(t => t.id === selectedTodoId);
        if (!exists) { closeDetail(); return; }
        if (!isEditingProject && !detailCol.contains(document.activeElement)) renderDetail();
    };
    appState.channels.todosChanged.subscribe(todosChangedHandler);
    renderList();
}
