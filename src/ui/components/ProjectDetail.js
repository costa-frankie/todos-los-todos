import { format, parseISO } from 'date-fns';
import { appState } from '../../state/AppState.js';

const PRIORITY_OPTS = [
    { value: 'low',    label: 'Low',    active: 'bg-green-500/20 text-green-300 border-green-500/40' },
    { value: 'medium', label: 'Medium', active: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40' },
    { value: 'high',   label: 'High',   active: 'bg-red-500/20 text-red-300 border-red-500/40' },
];
const INACTIVE_BTN = 'border-black/10 dark:border-white/20 text-black/30 dark:text-white/40 hover:text-black/60 dark:hover:text-white/70';

/**
 * Renders the detail/edit panel for a single project.
 * @param {Object} project - The project to edit
 * @param {Object} opts    - { onClose } callbacks
 * @returns {HTMLElement}
 */
export function renderProjectDetail(project, { onClose } = {}) {
    let currentPriority = project.priority;

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-1 p-1';

    // ── Header ───────────────────────────────────────────────────────────
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';

    const backBtn = document.createElement('button');
    backBtn.className = 'material-symbols-rounded text-black/50 dark:text-white/60 hover:text-black/80 dark:hover:text-white transition-colors';
    backBtn.textContent = 'arrow_back';
    backBtn.addEventListener('click', onClose);

    const label = document.createElement('span');
    label.className = 'text-xs text-black/30 dark:text-white/40 uppercase tracking-wide';
    label.textContent = 'Edit Project';

    header.append(backBtn, label);

    // ── Title ────────────────────────────────────────────────────────────
    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.value = project.title;
    titleInput.className = 'w-full bg-transparent text-lg font-semibold text-black/80 dark:text-white placeholder-black/30 dark:placeholder-white/30 outline-none border-b border-transparent focus:border-black/15 dark:focus:border-white/30 pb-px';
    titleInput.addEventListener('keydown', e => { if (e.key === 'Enter') titleInput.blur(); });

    // ── Description ──────────────────────────────────────────────────────
    const descInput = document.createElement('textarea');
    descInput.value = project.description ?? '';
    descInput.placeholder = 'Add a description…';
    descInput.rows = 3;
    descInput.className = 'w-full bg-transparent text-sm text-black/60 dark:text-white/70 placeholder-black/30 dark:placeholder-white/30 outline-none resize-none border-b border-transparent focus:border-black/15 dark:focus:border-white/30';

    // ── Meta fields ──────────────────────────────────────────────────────
    const meta = document.createElement('div');
    meta.className = 'flex flex-col gap-0.5';

    // Due date
    const dueRow = metaRow('calendar_today', 'Due');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = project.dueDate ? format(parseISO(project.dueDate), 'yyyy-MM-dd') : '';
    dateInput.className = 'bg-transparent text-sm text-black/60 dark:text-white/70 outline-none cursor-pointer';
    dueRow.appendChild(dateInput);

    // Priority
    const prioRow = metaRow('bolt', 'Priority');
    const prioBtns = document.createElement('div');
    prioBtns.className = 'flex gap-px';
    PRIORITY_OPTS.forEach(opt => {
        const btn = document.createElement('button');
        btn.dataset.p = opt.value;
        btn.className = `text-xs px-0.5 py-px rounded-lg border transition-colors ${project.priority === opt.value ? opt.active : INACTIVE_BTN}`;
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
            btn.blur();
            currentPriority = opt.value;
            prioBtns.querySelectorAll('button').forEach(b => {
                const o = PRIORITY_OPTS.find(x => x.value === b.dataset.p);
                b.className = `text-xs px-0.5 py-px rounded-lg border transition-colors ${b.dataset.p === currentPriority ? o.active : INACTIVE_BTN}`;
            });
        });
        prioBtns.appendChild(btn);
    });
    prioRow.appendChild(prioBtns);

    meta.append(dueRow, prioRow);

    // ── Actions ──────────────────────────────────────────────────────────
    const actions = document.createElement('div');
    actions.className = 'flex gap-0.5 pt-1';

    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Save';
    saveBtn.className = 'px-1 py-0.5 rounded-lg bg-black/5 dark:bg-white/10 text-black/80 dark:text-white text-sm font-medium hover:bg-black/10 dark:hover:bg-white/20 transition-colors';
    saveBtn.addEventListener('click', () => {
        const title = titleInput.value.trim();
        if (!title) {
            titleInput.classList.add('border-red-400');
            titleInput.focus();
            setTimeout(() => titleInput.classList.remove('border-red-400'), 1200);
            return;
        }
        appState.setProjects(appState.getProjects().map(p => p.id === project.id ? {
            ...p,
            title,
            description: descInput.value,
            dueDate: dateInput.value ? new Date(dateInput.value).toISOString() : null,
            priority: currentPriority,
        } : p));
        onClose?.();
    });

    actions.appendChild(saveBtn);

    el.append(header, titleInput, descInput, meta, actions);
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
