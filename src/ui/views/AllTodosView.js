import { renderTodoCard } from '../components/TodoCard.js';
import { renderTodoDetail } from '../components/TodoDetail.js';

const FILTERS = ['all', 'active', 'done'];

export function renderAllTodosView(container, store, params, app) {
    let currentFilter = 'all';
    let selectedTodoId = params.initialId ?? null;

    const wrapper = document.createElement('div');
    wrapper.className = 'flex gap-1 h-full';
    container.appendChild(wrapper);

    const listCol = document.createElement('div');
    listCol.className = 'flex-1 min-w-0 flex flex-col';
    wrapper.appendChild(listCol);

    const detailCol = document.createElement('div');
    wrapper.appendChild(detailCol);

    function updateLayout() {
        if (selectedTodoId) {
            listCol.className   = 'hidden lg:flex lg:flex-1 lg:min-w-0 lg:flex-col';
            detailCol.className = 'flex-1 flex flex-col overflow-y-auto lg:flex-none lg:w-[24rem] lg:border-l lg:border-black/10 lg:pl-1';
        } else {
            listCol.className   = 'flex-1 min-w-0 flex flex-col';
            detailCol.className = 'hidden';
        }
    }

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between mb-1 shrink-0';

    const heading = document.createElement('h1');
    heading.className = 'text-2xl font-bold';
    heading.textContent = 'All (todos los todos)';

    const filterGroup = document.createElement('div');
    filterGroup.className = 'flex gap-px';

    FILTERS.forEach(filter => {
        const btn = document.createElement('button');
        btn.dataset.filter = filter;
        btn.className = `text-sm px-0.5 py-px rounded-lg capitalize transition-colors ${filter === currentFilter ? 'bg-black/10 text-black/80' : 'text-black/40 hover:text-black/80'}`;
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

    function renderList() {
        list.innerHTML = '';

        const filtered = store.todos.filter(todo => {
            if (currentFilter === 'active') return !todo.isComplete();
            if (currentFilter === 'done') return todo.isComplete();
            return true;
        });

        if (filtered.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'text-black/30 dark:text-white/40 text-sm mt-1';
            empty.textContent = store.todos.length === 0
                ? 'No todos yet. Create one with the + button.'
                : 'No todos match this filter.';
            list.appendChild(empty);
            return;
        }

        store.projects.forEach(project => {
            const group = filtered.filter(t => t.projectId === project.id);
            if (group.length === 0) return;

            const groupHeading = document.createElement('h2');
            groupHeading.className = 'text-xs font-semibold uppercase tracking-wider text-black/30 mt-2 mb-0.5 px-0.5';
            groupHeading.textContent = project.title;
            list.appendChild(groupHeading);

            group.forEach(todo => {
                const card = renderTodoCard(todo, store, app, selectTodo);
                if (todo.id === selectedTodoId) {
                    card.classList.add('ring-1', 'ring-black/20', 'dark:ring-white/30');
                }
                list.appendChild(card);
            });
        });
    }

    function renderDetail() {
        const todo = store.getTodo(selectedTodoId);
        if (!todo) { closeDetail(); return; }
        detailCol.innerHTML = '';
        detailCol.appendChild(renderTodoDetail(todo, store, app, {
            onClose:  closeDetail,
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

    updateLayout();
    renderList();
    if (selectedTodoId) renderDetail();

}