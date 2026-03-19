import { format, parseISO } from 'date-fns';
import { appState } from '../../state/AppState.js';
import { renderTagEditor } from './TagEditor.js';
import { renderChecklistWidget } from './ChecklistWidget.js';

/**
 * Renders the detail panel for a single todo.
 * @param {Object} todo    - The todo to display
 * @param {Array}  allTags - All tag objects from appState
 * @param {Object} opts    - { onClose, onDelete } callbacks
 * @returns {HTMLElement}
 */

const PRIORITY_OPTS = [
    { value: 'low',    label: 'Low',    active: 'bg-green-500/20 text-green-500 dark:text-green-300 dark:border-green-500/40' },
    { value: 'medium', label: 'Medium', active: 'bg-yellow-500/10 text-yellow-500 dark:text-yellow-300 dark:border-yellow-500/40' },
    { value: 'high',   label: 'High',   active: 'bg-red-500/20 text-red-500 dark:text-red-300 dark:border-red-500/40' },
];
const INACTIVE_BTN = 'border-black/10 dark:border-white/20 text-black/30 dark:text-white/40 hover:text-black/60 dark:hover:text-white/70';

export function renderTodoDetail(todo, { onClose, onDelete } = {}) {
    function save(changes) {
        appState.setTodos(appState.getTodos().map(t => t.id === todo.id ? { ...t, ...changes } : t));
    }

    // Always reads the latest version of this todo from state
    function fresh() {
        return appState.getTodos().find(t => t.id === todo.id) ?? todo;
    }

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-1 p-1';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';

    const backBtn = document.createElement('button');
    backBtn.className = 'material-symbols-rounded text-black/50 dark:text-white/60 hover:text-black/80 dark:hover:text-white transition-colors';
    backBtn.textContent = 'arrow_back';
    backBtn.addEventListener('click', onClose);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'material-symbols-rounded text-black/30 dark:text-white/40 hover:text-red-500 dark:hover:text-red-400 transition-colors';
    deleteBtn.textContent = 'delete';
    deleteBtn.addEventListener('click', () => {
        deleteBtn.blur();
        if (!window.confirm(`Delete "${todo.title}"?`)) return;
        appState.setTodos(appState.getTodos().filter(t => t.id !== todo.id));
        onDelete?.();
    });

    header.append(backBtn, deleteBtn);

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-start gap-0.5';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mt-px shrink-0 material-symbols-rounded text-xl text-black/60 dark:text-white/70 hover:text-black/80 dark:hover:text-white transition-colors leading-none';
    toggleBtn.textContent = todo.status === 'done' ? 'task_alt' : 'radio_button_unchecked';
    toggleBtn.addEventListener('click', () => {
        toggleBtn.blur();
        const nowDone = fresh().status !== 'done';
        save({ status: nowDone ? 'done' : 'todo', completedDate: nowDone ? new Date().toISOString() : null });
    });

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.value = todo.title;
    titleInput.className = `flex-1 bg-transparent text-lg font-semibold placeholder-black/30 dark:placeholder-white/30 outline-none border-b border-transparent focus:border-black/15 dark:focus:border-white/30 pb-px ${todo.status === 'done' ? 'line-through text-black/40 dark:text-white/50' : 'text-black/80 dark:text-white'}`;
    titleInput.addEventListener('blur', () => {
        const val = titleInput.value.trim();
        if (!val) { titleInput.value = fresh().title; return; }
        if (val !== fresh().title) save({ title: val });
    });
    titleInput.addEventListener('keydown', e => { if (e.key === 'Enter') titleInput.blur(); });

    titleRow.append(toggleBtn, titleInput);

    const descInput = document.createElement('textarea');
    descInput.value = todo.description;
    descInput.placeholder = 'Add a description…';
    descInput.rows = 3;
    descInput.className = 'w-full bg-transparent text-sm text-black/60 dark:text-white/70 placeholder-black/30 dark:placeholder-white/30 outline-none resize-none border-b border-transparent focus:border-black/15 dark:focus:border-white/30';
    descInput.addEventListener('blur', () => {
        if (descInput.value !== fresh().description) save({ description: descInput.value });
    });

    const meta = document.createElement('div');
    meta.className = 'flex flex-col gap-0.5';

    const dueRow = metaRow('calendar_today', 'Due');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = todo.dueDate ? format(parseISO(todo.dueDate), 'yyyy-MM-dd') : '';
    dateInput.className = 'bg-transparent text-sm text-black/60 dark:text-white/70 outline-none cursor-pointer';
    dateInput.addEventListener('change', () => {
        save({ dueDate: dateInput.value ? new Date(`${dateInput.value}T12:00:00`).toISOString() : null });
    });
    dueRow.appendChild(dateInput);

    const prioRow = metaRow('bolt', 'Priority');
    const prioBtns = document.createElement('div');
    prioBtns.className = 'flex gap-px';
    PRIORITY_OPTS.forEach(opt => {
        const btn = document.createElement('button');
        btn.dataset.p = opt.value;
        btn.className = `text-xs px-0.5 py-px rounded-lg border transition-colors ${todo.priority === opt.value ? opt.active : INACTIVE_BTN}`;
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
            btn.blur();
            save({ priority: opt.value });
        });
        prioBtns.appendChild(btn);
    });
    prioRow.appendChild(prioBtns);

    const projectRow = metaRow('folder', 'Project');
    const projectSelect = document.createElement('select');
    projectSelect.className = 'bg-transparent text-sm text-black/60 dark:text-white/70 outline-none cursor-pointer [&>option]:bg-white dark:[&>option]:bg-neutral-900';

    function buildProjectOptions() {
        projectSelect.innerHTML = '';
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
        const cur = fresh();
        const hasProject = cur.projectId && cur.projectId !== 'default';
        if (hasProject) {
            projectSelect.value = cur.projectId;
        } else {
            const projects = appState.getProjects();
            if (projects.length > 0) {
                projectSelect.value = projects[0].id;
            }
        }
    }
    buildProjectOptions();
    projectSelect.addEventListener('change', () => {
        save({ projectId: projectSelect.value || null });
    });
    projectRow.appendChild(projectSelect);

    meta.append(projectRow, prioRow, dueRow);

    meta.appendChild(renderTagEditor({
        getTagIds: () => fresh().tags,
        onTagsChange: ids => save({ tags: ids }),
    }));

    const { el: checklistSection } = renderChecklistWidget({
        initialItems: fresh().checklist,
        allowToggle: true,
        onChange: items => save({ checklist: items }),
    });

    el.append(header, titleRow, descInput, meta, checklistSection);
    return el;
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
