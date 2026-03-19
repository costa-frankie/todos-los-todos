import { appState } from '../../state/AppState.js';
import { renderTodoCard } from '../components/TodoCard.js';
import { renderTodoDetail } from '../components/TodoDetail.js';
import { isDueToday } from '../../utils/dateHelpers.js';

const FILTERS = ['all', 'active', 'done'];
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// Module-level references so re-renders can unsubscribe the previous handlers
let todosChangedHandler = null;
let tagsChangedHandler = null;

export function renderTodayView(container) {
    let currentFilter = 'all';
    let selectedTodoId = null;

    if (todosChangedHandler) {
        appState.channels.todosChanged.unsubscribe(todosChangedHandler);
        todosChangedHandler = null;
    }
    if (tagsChangedHandler) {
        appState.channels.tagsChanged.unsubscribe(tagsChangedHandler);
        tagsChangedHandler = null;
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
    heading.textContent = 'Today';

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
        const allTodos = appState.getTodos();
        const tags = appState.getTags();

        const todayTodos = allTodos.filter(t => t.dueDate === null || isDueToday(t.dueDate));

        const filtered = todayTodos.filter(t => {
            if (currentFilter === 'active') return t.status !== 'done';
            if (currentFilter === 'done')   return t.status === 'done';
            return true;
        });

        filtered.sort((a, b) =>
            (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1) ||
            a.title.localeCompare(b.title)
        );

        list.innerHTML = '';

        if (filtered.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'text-black/30 dark:text-white/40 text-sm mt-1';
            if (allTodos.length === 0) {
                empty.textContent = 'No todos yet. Create one with the + button.';
            } else if (todayTodos.length === 0) {
                empty.textContent = 'Nothing due today or undated.';
            } else {
                empty.textContent = 'No todos match this filter.';
            }
            list.appendChild(empty);
            return;
        }

        for (const todo of filtered) {
            const card = renderTodoCard(todo, tags, () => selectTodo(todo.id));
            if (todo.id === selectedTodoId) card.classList.add('ring-1', 'ring-black/20', 'dark:ring-white/30');
            list.appendChild(card);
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

    renderList();
}
