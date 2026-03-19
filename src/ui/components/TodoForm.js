import { appState } from '../../state/AppState.js';
import { createTodo } from '../../models/Todo.js';
import { renderTagEditor } from './TagEditor.js';
import { renderChecklistWidget } from './ChecklistWidget.js';

/**
 * Renders a form for creating a new todo into the given container.
 * @param {HTMLElement} container
 */

const PRIORITY_OPTS = [
    { value: 'low',    label: 'Low',    active: 'bg-green-500/20 text-green-300 border-green-500/40' },
    { value: 'medium', label: 'Medium', active: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40' },
    { value: 'high',   label: 'High',   active: 'bg-red-500/20 text-red-300 border-red-500/40' },
];
const INACTIVE_BTN = 'border-black/10 dark:border-white/20 text-black/30 dark:text-white/40 hover:text-black/60 dark:hover:text-white/70';

export function renderTodoForm(container) {
    let priority = 'medium';
    let selectedTagIds = [];

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-1 p-1 max-w-lg';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';

    const heading = document.createElement('h2');
    heading.className = 'text-lg font-semibold text-black/80 dark:text-white';
    heading.textContent = 'New Todo';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'material-symbols-rounded text-black/50 dark:text-white/60 hover:text-black/80 dark:hover:text-white transition-colors';
    cancelBtn.textContent = 'close';
    cancelBtn.addEventListener('click', () => appState.setView('allTodos'));

    header.append(heading, cancelBtn);

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.placeholder = 'Todo title…';
    titleInput.className = 'bg-transparent text-lg font-semibold text-black/80 dark:text-white placeholder-black/30 dark:placeholder-white/30 outline-none border-b border-black/10 dark:border-white/20 focus:border-black/25 dark:focus:border-white/50 pb-px transition-colors';
    titleInput.autofocus = true;
    titleInput.addEventListener('keydown', e => { if (e.key === 'Enter') titleInput.blur(); });

    const descInput = document.createElement('textarea');
    descInput.placeholder = 'Add a description…';
    descInput.rows = 3;
    descInput.className = 'w-full bg-transparent text-sm text-black/60 dark:text-white/70 placeholder-black/30 dark:placeholder-white/30 outline-none resize-none border-b border-transparent focus:border-black/15 dark:focus:border-white/30';

    const meta = document.createElement('div');
    meta.className = 'flex flex-col gap-0.5';

    const dueRow = metaRow('calendar_today', 'Due');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.className = 'bg-transparent text-sm text-black/60 dark:text-white/70 outline-none cursor-pointer';
    dueRow.appendChild(dateInput);

    const prioRow = metaRow('bolt', 'Priority');
    const prioBtns = document.createElement('div');
    prioBtns.className = 'flex gap-px';
    PRIORITY_OPTS.forEach(opt => {
        const btn = document.createElement('button');
        btn.dataset.p = opt.value;
        btn.className = `text-xs px-0.5 py-px rounded-lg border transition-colors ${opt.value === priority ? opt.active : INACTIVE_BTN}`;
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
            btn.blur();
            priority = opt.value;
            prioBtns.querySelectorAll('button').forEach(b => {
                const o = PRIORITY_OPTS.find(x => x.value === b.dataset.p);
                b.className = `text-xs px-0.5 py-px rounded-lg border transition-colors ${b.dataset.p === priority ? o.active : INACTIVE_BTN}`;
            });
        });
        prioBtns.appendChild(btn);
    });
    prioRow.appendChild(prioBtns);

    const projectRow = metaRow('folder', 'Project');
    const projectSelect = document.createElement('select');
    projectSelect.className = 'bg-transparent text-sm text-black/60 dark:text-white/70 outline-none cursor-pointer [&>option]:bg-white dark:[&>option]:bg-neutral-900';
    const noneOpt = document.createElement('option');
    noneOpt.value = '';
    noneOpt.textContent = '— None —';
    projectSelect.appendChild(noneOpt);
    appState.getProjects().forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.title;
        projectSelect.appendChild(opt);
    });
    projectRow.appendChild(projectSelect);

    meta.append(dueRow, prioRow, projectRow, renderTagEditor({
        getTagIds: () => selectedTagIds,
        onTagsChange: ids => { selectedTagIds = ids; },
    }));

    const { el: checklistSection, getChecklist } = renderChecklistWidget({
        initialItems: [],
        allowToggle: false,
    });

    const actions = document.createElement('div');
    actions.className = 'flex gap-0.5 pt-1';

    const submitBtn = document.createElement('button');
    submitBtn.textContent = 'Add Todo';
    submitBtn.className = 'px-1 py-0.5 rounded-lg bg-black/5 dark:bg-white/10 text-black/80 dark:text-white text-sm font-medium hover:bg-black/10 dark:hover:bg-white/20 transition-colors';
    submitBtn.addEventListener('click', () => {
        const title = titleInput.value.trim();
        if (!title) {
            titleInput.classList.add('border-red-400');
            titleInput.focus();
            setTimeout(() => titleInput.classList.remove('border-red-400'), 1200);
            return;
        }
        const todo = createTodo({
            title,
            description: descInput.value,
            dueDate: dateInput.value ? new Date(dateInput.value).toISOString() : null,
            priority,
            checklist: getChecklist(),
            tags: selectedTagIds,
            projectId: projectSelect.value || 'default',
        });
        appState.addTodo(todo);
        appState.setView('allTodos');
    });

    actions.appendChild(submitBtn);

    el.append(header, titleInput, descInput, meta, checklistSection, actions);
    container.appendChild(el);
}

function metaRow(icon, label) {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-0.5';

    const ic = document.createElement('span');
    ic.className = 'material-symbols-rounded text-base text-black/30 dark:text-white/40 shrink-0';
    ic.textContent = icon;

    const lb = document.createElement('span');
    lb.className = 'text-xs text-black/30 dark:text-white/40 shrink-0 min-w-[4rem]';
    lb.textContent = label;

    row.append(ic, lb);
    return row;
}
