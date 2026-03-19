import { appState } from '../../state/AppState.js';
import { renderTodoCard } from '../components/TodoCard.js';
import { renderTodoDetail } from '../components/TodoDetail.js';

const FILTERS = ['all', 'active', 'done'];

// Module-level references so re-renders can unsubscribe the previous handlers
let todosChangedHandler = null;
let tagsChangedHandler = null;
let projectsChangedHandler = null;

export function renderAllTodosView(container, { initialId } = {}) {
    let currentFilter = 'all';
    let selectedTodoId = initialId ?? null;

    if (todosChangedHandler) {
        appState.channels.todosChanged.unsubscribe(todosChangedHandler);
        todosChangedHandler = null;
    }
    if (tagsChangedHandler) {
        appState.channels.tagsChanged.unsubscribe(tagsChangedHandler);
        tagsChangedHandler = null;
    }
    if (projectsChangedHandler) {
        appState.channels.projectsChanged.unsubscribe(projectsChangedHandler);
        projectsChangedHandler = null;
    }

    container.innerHTML = '';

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
    header.className = 'flex items-center justify-between mb-1 shrink-0';

    const heading = document.createElement('h1');
    heading.className = 'text-2xl font-bold';
    heading.textContent = 'All Todos';

    const filterGroup = document.createElement('div');
    filterGroup.className = 'flex gap-px';
    FILTERS.forEach(filter => {
        const btn = document.createElement('button');
        btn.dataset.filter = filter;
        btn.className = `text-sm px-0.5 py-px rounded-lg capitalize transition-colors ${filter === currentFilter ? 'bg-black/10 dark:bg-white/20 text-black/80 dark:text-white' : 'text-black/40 dark:text-white/50 hover:text-black/80 dark:hover:text-white'}`;
        btn.textContent = filter;
        btn.addEventListener('click', () => {
            currentFilter = filter;
            filterGroup.querySelectorAll('button').forEach(b => {
                const active = b.dataset.filter === currentFilter;
                b.className = `text-sm px-0.5 py-px rounded-lg capitalize transition-colors ${active ? 'bg-black/10 dark:bg-white/20 text-black/80 dark:text-white' : 'text-black/40 dark:text-white/50 hover:text-black/80 dark:hover:text-white'}`;
            });
            renderList();
        });
        filterGroup.appendChild(btn);
    });

    header.append(heading, filterGroup);

    const list = document.createElement('div');
    list.className = 'flex flex-col gap-0.5 overflow-y-auto';

    listCol.append(header, list);

    function updateLayout() {
        if (selectedTodoId) {
            listCol.className = 'hidden lg:flex lg:flex-1 lg:min-w-0 lg:flex-col';
            detailCol.className = 'flex-1 flex flex-col overflow-y-auto lg:flex-none lg:w-[24rem] lg:border-l lg:border-black/10 lg:dark:border-white/10 lg:pl-1';
        } else {
            listCol.className = 'flex-1 min-w-0 flex flex-col';
            detailCol.className = 'hidden';
        }
    }

    function renderList() {
        const todos    = appState.getTodos();
        const tags     = appState.getTags();
        const projects = appState.getProjects();

        const filtered = todos.filter(todo => {
            if (currentFilter === 'active') return todo.status !== 'done';
            if (currentFilter === 'done')   return todo.status === 'done';
            return true;
        });

        list.innerHTML = '';

        if (filtered.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'text-black/30 dark:text-white/40 text-sm mt-1';
            empty.textContent = todos.length === 0
                ? 'No todos yet. Create one with the + button.'
                : 'No todos match this filter.';
            list.appendChild(empty);
            return;
        }

        const projectMap = new Map(projects.map(p => [p.id, p]));
        const groups = new Map();
        for (const project of projects) {
            groups.set(project.id, { label: project.title, todos: [] });
        }
        groups.set('__none__', { label: 'No Project', todos: [] });

        for (const todo of filtered) {
            const key = projectMap.has(todo.projectId) ? todo.projectId : '__none__';
            groups.get(key).todos.push(todo);
        }

        for (const { label, todos: groupTodos } of groups.values()) {
            if (groupTodos.length === 0) continue;

            const heading = document.createElement('h2');
            heading.className = 'text-xs font-semibold uppercase tracking-wider text-black/30 dark:text-white/40 mt-2 mb-0.5 px-0.5';
            heading.textContent = label;
            list.appendChild(heading);

            for (const todo of groupTodos) {
                const card = renderTodoCard(todo, tags, () => selectTodo(todo.id));
                if (todo.id === selectedTodoId) card.classList.add('ring-1', 'ring-black/20', 'dark:ring-white/30');
                list.appendChild(card);
            }
        }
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

    todosChangedHandler = () => {
        renderList();
        if (!selectedTodoId) return;
        const exists = appState.getTodos().some(t => t.id === selectedTodoId);
        if (!exists) { closeDetail(); return; }
        if (!detailCol.contains(document.activeElement)) renderDetail();
    };
    appState.channels.todosChanged.subscribe(todosChangedHandler);

    tagsChangedHandler = () => renderList();
    appState.channels.tagsChanged.subscribe(tagsChangedHandler);

    projectsChangedHandler = () => renderList();
    appState.channels.projectsChanged.subscribe(projectsChangedHandler);

    renderList();
    if (selectedTodoId) {
        updateLayout();
        renderDetail();
    }
}
