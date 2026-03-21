import { format, parseISO }                  from 'date-fns';
import { metaRow, renderPriorityButtons }    from '../uiHelpers.js';
import { renderTagEditor }                   from './TagEditor.js';
import { renderChecklistWidget }             from './ChecklistWidget.js';

export function renderTodoDetail(todo, store, app, { onClose, onDelete } = {}) {

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-1 p-1';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';

    const backBtn = document.createElement('button');
    backBtn.className = 'material-symbols-rounded text-black/50 hover:text-black/80 transition-colors';
    backBtn.textContent = 'arrow_back';
    backBtn.addEventListener('click', onClose);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'material-symbols-rounded text-black/30 hover:text-red-500 transition-colors';
    deleteBtn.textContent = 'delete';
    deleteBtn.addEventListener('click', () => {
        deleteBtn.blur();
        if (!window.confirm(`Delete "${todo.title}"?`)) return;
        store.deleteTodo(todo.id);
        store.save();
        onDelete?.();
    });

    header.append(backBtn, deleteBtn);

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-start gap-0.5';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mt-px shrink-0 material-symbols-rounded text-xl text-black/60 hover:text-black/80 transition-colors leading-none';
    toggleBtn.textContent = todo.isComplete() ? 'task_alt' : 'radio_button_unchecked';
    toggleBtn.addEventListener('click', () => {
        toggleBtn.blur();
        todo.toggleComplete();
        store.save();
        app.render();
    });

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.value = todo.title;
    titleInput.className = `flex-1 bg-transparent text-lg font-semibold placeholder-black/30 outline-none border-b border-transparent focus:border-black/15 pb-px ${todo.isComplete() ? 'line-through text-black/40' : 'text-black/80'}`;
    titleInput.addEventListener('blur', () => {
        const val = titleInput.value.trim();
        if (!val) { titleInput.value = todo.title; return; }
        if (val !== todo.title) {
            store.updateTodo(todo.id, { title: val });
            store.save();
        }
    });
    titleInput.addEventListener('keydown', e => { if (e.key === 'Enter') titleInput.blur(); });

    titleRow.append(toggleBtn, titleInput);

    const descInput = document.createElement('textarea');
    descInput.value = todo.description;
    descInput.placeholder = 'Add a description…';
    descInput.rows = 3;
    descInput.className = 'w-full bg-transparent text-sm text-black/60 placeholder-black/30 outline-none resize-none border-b border-transparent focus:border-black/15';
    descInput.addEventListener('blur', () => {
        if (descInput.value !== todo.description) {
            store.updateTodo(todo.id, { description: descInput.value });
            store.save();
        }
    });

    const meta = document.createElement('div');
    meta.className = 'flex flex-col gap-0.5';

    // Due date
    const dueRow = metaRow('calendar_today', 'Due');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = todo.dueDate ? format(parseISO(todo.dueDate), 'yyyy-MM-dd') : '';
    dateInput.className = 'bg-transparent text-sm text-black/60 outline-none cursor-pointer';
    dateInput.addEventListener('change', () => {
        store.updateTodo(todo.id, {
            dueDate: dateInput.value ? new Date(`${dateInput.value}T12:00:00`).toISOString() : null,
        });
        store.save();
    });
    dueRow.appendChild(dateInput);

    // Priority
    const prioRow = metaRow('bolt', 'Priority');
    const prioBtns = document.createElement('div');
    prioBtns.className = 'flex gap-px';
    renderPriorityButtons(prioBtns, todo.priority, val => {
        store.updateTodo(todo.id, { priority: val });
        store.save();
    });
    prioRow.appendChild(prioBtns);

    // Project
    const projectRow = metaRow('folder', 'Project');
    const projectSelect = document.createElement('select');
    projectSelect.className = 'bg-transparent text-sm text-black/60 outline-none cursor-pointer';
    store.projects.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.title;
        if (p.id === todo.projectId) opt.selected = true;
        projectSelect.appendChild(opt);
    });
    projectSelect.addEventListener('change', () => {
        store.updateTodo(todo.id, { projectId: projectSelect.value });
        store.save();
    });
    projectRow.appendChild(projectSelect);

    // Tags
    const tagEditor = renderTagEditor({
        store,
        getTagIds:    () => store.getTodo(todo.id)?.tags ?? [],
        onTagsChange: ids => {
            store.updateTodo(todo.id, { tags: ids });
            store.save();
        },
    });

    meta.append(dueRow, prioRow, projectRow, tagEditor);

    const { el: checklistEl } = renderChecklistWidget({
        initialItems: todo.checklist,
        allowToggle:  true,
        onChange: items => {
            store.updateTodo(todo.id, { checklist: items });
            store.save();
        },
    });

    el.append(header, titleRow, descInput, meta, checklistEl);
    return el;
}