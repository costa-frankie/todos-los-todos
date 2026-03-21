import { format, parseISO } from 'date-fns';
import { renderTagBadge } from './TagBadge.js';

const PRIORITY_CLASSES = {
    low:    'bg-green-500',
    medium: 'bg-yellow-400',
    high:   'bg-red-500',
};

export function renderTodoCard(todo, store, app, onSelect) {
    const isDone = todo.isComplete();

    const card = document.createElement('div');
    card.className = `flex items-start gap-0.5 p-1 rounded-xl bg-black/5 hover:bg-black/10 transition-colors cursor-pointer ${isDone ? 'opacity-50' : ''}`.trim();

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mt-px shrink-0 text-black/60 hover:text-black/80 transition-colors material-symbols-rounded text-xl leading-none';
    toggleBtn.textContent = isDone ? 'task_alt' : 'radio_button_unchecked';
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        todo.toggleComplete();
        store.save();
        app.render();   
    });

    const body = document.createElement('div');
    body.className = 'flex-1 min-w-0';

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-center gap-0.5';

    const title = document.createElement('span');
    title.className = `flex-1 font-medium truncate ${isDone ? 'line-through text-black/40' : 'text-black/80'}`;
    title.textContent = todo.title;

    const priorityDot = document.createElement('span');
    priorityDot.className = `shrink-0 w-0.5 h-0.5 rounded-full ${PRIORITY_CLASSES[todo.priority] ?? PRIORITY_CLASSES.medium}`;

    titleRow.append(title, priorityDot);
    body.appendChild(titleRow);

    if (todo.description) {
        const desc = document.createElement('p');
        desc.className = 'text-sm text-black/40 truncate mt-px';
        desc.textContent = todo.description;
        body.appendChild(desc);
    }

    const hasFooter = todo.tags.length > 0 || todo.dueDate || todo.checklist.length > 0;
    if (hasFooter) {
        const footer = document.createElement('div');
        footer.className = 'flex flex-wrap items-center gap-x-0.5 gap-y-px mt-0.5';

        if (todo.tags.length > 0) {
            const tagRow = document.createElement('div');
            tagRow.className = 'flex flex-wrap gap-0.5';
            todo.tags.forEach(tagId => {
                const tag = store.getTag(tagId);
                if (tag) tagRow.appendChild(renderTagBadge(tag));
            });
            footer.appendChild(tagRow);
        }

        if (todo.dueDate) {
            const overdue = todo.isOverDue();
            const due = document.createElement('span');
            due.className = `text-xs ${overdue ? 'text-red-500' : 'text-black/40'}`;
            due.textContent = `Due ${format(parseISO(todo.dueDate), 'MMM d')}`;
            footer.appendChild(due);
        }

        if (todo.checklist.length > 0) {
            const done = todo.checklist.filter(item => item.completed).length;
            const progress = document.createElement('span');
            progress.className = 'text-xs text-black/40';
            progress.textContent = `${done}/${todo.checklist.length} tasks`;
            footer.appendChild(progress);
        }

        body.appendChild(footer);
    }

    card.addEventListener('click', () => onSelect?.(todo.id));
    card.append(toggleBtn, body);
    return card;
}
