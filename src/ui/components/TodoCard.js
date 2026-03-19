import { format, parseISO, isPast, isToday } from 'date-fns';
import { appState } from '../../state/AppState.js';
import { renderTagBadge } from './TagBadge.js';

/**
 * Renders a single todo as a card element.
 * @param {Object} todo - Todo object from appState
 * @param {Array}  allTags - All tag objects from appState (used to resolve todo.tags IDs)
 * @returns {HTMLElement}
 */

const PRIORITY_CLASSES = {
    low:    'bg-green-500',
    medium: 'bg-yellow-400',
    high:   'bg-red-500',
};

export function renderTodoCard(todo, allTags, onSelect) {
    const isDone = todo.status === 'done';

    const card = document.createElement('div');
    card.className = `flex items-start gap-0.5 p-1 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 transition-colors cursor-pointer ${isDone ? 'opacity-50' : ''}`.trim();

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mt-px shrink-0 text-black/60 dark:text-white/70 hover:text-black/80 dark:hover:text-white transition-colors material-symbols-rounded text-xl leading-none';
    toggleBtn.textContent = isDone ? 'task_alt' : 'radio_button_unchecked';
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const updatedTodos = appState.getTodos().map(t =>
            t.id === todo.id
                ? { ...t, status: isDone ? 'todo' : 'done', completedDate: isDone ? null : new Date().toISOString() }
                : t
        );
        appState.setTodos(updatedTodos);
    });

    const body = document.createElement('div');
    body.className = 'flex-1 min-w-0';

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-center gap-0.5';

    const title = document.createElement('span');
    title.className = `flex-1 font-medium truncate ${isDone ? 'line-through text-black/40 dark:text-white/50' : 'text-black/80 dark:text-white'}`;
    title.textContent = todo.title;

    const priorityDot = document.createElement('span');
    priorityDot.className = `shrink-0 w-0.5 h-0.5 rounded-full ${PRIORITY_CLASSES[todo.priority] ?? PRIORITY_CLASSES.medium}`;

    titleRow.append(title, priorityDot);
    body.appendChild(titleRow);

    if (todo.description) {
        const desc = document.createElement('p');
        desc.className = 'text-sm text-black/40 dark:text-white/50 truncate mt-px';
        desc.textContent = todo.description;
        body.appendChild(desc);
    }

    const hasFooter = todo.tags.length > 0 || todo.dueDate || todo.checklist.length > 0;
    if (hasFooter) {
        const footer = document.createElement('div');
        footer.className = 'flex flex-wrap items-center gap-x-0.5 gap-y-px mt-0.5';

        if (todo.tags.length > 0) {
            const tagMap = new Map(allTags.map(t => [t.id, t]));
            const tagRow = document.createElement('div');
            tagRow.className = 'flex flex-wrap gap-0.5';
            todo.tags.forEach(tagId => {
                const tag = tagMap.get(tagId);
                if (tag) tagRow.appendChild(renderTagBadge(tag));
            });
            footer.appendChild(tagRow);
        }

        if (todo.dueDate) {
            const date = parseISO(todo.dueDate);
            const overdue = !isDone && isPast(date) && !isToday(date);
            const due = document.createElement('span');
            due.className = `text-xs ${overdue ? 'text-red-500 dark:text-red-400' : 'text-black/40 dark:text-white/50'}`;
            due.textContent = `Due ${format(date, 'MMM d')}`;
            footer.appendChild(due);
        }

        if (todo.checklist.length > 0) {
            const done = todo.checklist.filter(item => item.completed).length;
            const progress = document.createElement('span');
            progress.className = 'text-xs text-black/40 dark:text-white/50';
            progress.textContent = `${done}/${todo.checklist.length} tasks`;
            footer.appendChild(progress);
        }

        body.appendChild(footer);
    }

    card.addEventListener('click', () => onSelect?.(todo.id));
    card.append(toggleBtn, body);
    return card;
}
