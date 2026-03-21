import { format, parseISO }                  from 'date-fns';
import { metaRow, renderPriorityButtons }    from '../uiHelpers.js';

export function renderProjectDetail(project, store, app, { onClose, onDelete } = {}) {

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-1 p-1';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';

    const backBtn = document.createElement('button');
    backBtn.className = 'material-symbols-rounded text-black/50 hover:text-black/80 transition-colors';
    backBtn.textContent = 'arrow_back';
    backBtn.addEventListener('click', onClose);

    const label = document.createElement('span');
    label.className = 'text-xs text-black/30 uppercase tracking-wide';
    label.textContent = 'Edit Project';

    header.append(backBtn, label);

    if (!project.isDefault()) {
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'material-symbols-rounded text-black/30 hover:text-red-500 transition-colors';
        deleteBtn.textContent = 'delete';
        deleteBtn.addEventListener('click', () => {
            deleteBtn.blur();
            onDelete?.(project.id);
        });
        header.appendChild(deleteBtn);
    }

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.value = project.title;
    titleInput.className = 'w-full bg-transparent text-lg font-semibold text-black/80 placeholder-black/30 outline-none border-b border-transparent focus:border-black/15 pb-px';
    titleInput.disabled = project.isDefault();
    titleInput.addEventListener('blur', () => {
        const val = titleInput.value.trim();
        if (!val) { titleInput.value = project.title; return; }
        if (val !== project.title) {
            store.updateProject(project.id, { title: val });
            store.save();
        }
    });
    titleInput.addEventListener('keydown', e => { if (e.key === 'Enter') titleInput.blur(); });

    const descInput = document.createElement('textarea');
    descInput.value = project.description ?? '';
    descInput.placeholder = 'Add a description…';
    descInput.rows = 3;
    descInput.className = 'w-full bg-transparent text-sm text-black/60 placeholder-black/30 outline-none resize-none border-b border-transparent focus:border-black/15';
    descInput.addEventListener('blur', () => {
        if (descInput.value !== project.description) {
            store.updateProject(project.id, { description: descInput.value });
            store.save();
        }
    });

    const meta = document.createElement('div');
    meta.className = 'flex flex-col gap-0.5';

    // Due date
    const dueRow = metaRow('calendar_today', 'Due');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = project.dueDate ? format(parseISO(project.dueDate), 'yyyy-MM-dd') : '';
    dateInput.className = 'bg-transparent text-sm text-black/60 outline-none cursor-pointer';
    dateInput.addEventListener('change', () => {
        store.updateProject(project.id, {
            dueDate: dateInput.value ? new Date(`${dateInput.value}T12:00:00`).toISOString() : null,
        });
        store.save();
    });
    dueRow.appendChild(dateInput);

    // Priority
    const prioRow = metaRow('bolt', 'Priority');
    const prioBtns = document.createElement('div');
    prioBtns.className = 'flex gap-px';
    renderPriorityButtons(prioBtns, project.priority, val => {
        store.updateProject(project.id, { priority: val });
        store.save();
    });
    prioRow.appendChild(prioBtns);

    meta.append(dueRow, prioRow);

    el.append(header, titleInput, descInput, meta);
    return el;
}