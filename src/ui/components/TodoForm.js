import { Todo }                              from '../../models/Todo.js';
import { metaRow, renderPriorityButtons }    from '../uiHelpers.js';
import { renderTagEditor }                   from './TagEditor.js';
import { renderChecklistWidget }             from './ChecklistWidget.js';

export function renderTodoForm(container, store, app) {
    let priority       = 'medium';
    let selectedTagIds = [];

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-1 p-1 max-w-lg';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';

    const heading = document.createElement('h2');
    heading.className = 'text-lg font-semibold text-black/80';
    heading.textContent = 'New Todo';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'material-symbols-rounded text-black/50 hover:text-black/80 transition-colors';
    cancelBtn.textContent = 'close';
    cancelBtn.addEventListener('click', () => app.setView('allTodos'));

    header.append(heading, cancelBtn);

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.placeholder = 'Todo title…';
    titleInput.className = 'bg-transparent text-lg font-semibold text-black/80 placeholder-black/30 outline-none border-b border-black/10 focus:border-black/25 pb-px transition-colors';
    titleInput.autofocus = true;
    titleInput.addEventListener('keydown', e => { if (e.key === 'Enter') titleInput.blur(); });

    const descInput = document.createElement('textarea');
    descInput.placeholder = 'Add a description…';
    descInput.rows = 3;
    descInput.className = 'w-full bg-transparent text-sm text-black/60 placeholder-black/30 outline-none resize-none border-b border-transparent focus:border-black/15';

    const meta = document.createElement('div');
    meta.className = 'flex flex-col gap-0.5';

    // Due date
    const dueRow = metaRow('calendar_today', 'Due');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.className = 'bg-transparent text-sm text-black/60 outline-none cursor-pointer';
    dueRow.appendChild(dateInput);

    // Priority
    const prioRow = metaRow('bolt', 'Priority');
    const prioBtns = document.createElement('div');
    prioBtns.className = 'flex gap-px';
    renderPriorityButtons(prioBtns, priority, val => { priority = val; });
    prioRow.appendChild(prioBtns);

    // Project
    const projectRow = metaRow('folder', 'Project');
    const projectSelect = document.createElement('select');
    projectSelect.className = 'bg-transparent text-sm text-black/60 outline-none cursor-pointer';
    store.projects.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.title;
        projectSelect.appendChild(opt);
    });
    projectRow.appendChild(projectSelect);

    // Tags
    const tagEditor = renderTagEditor({
        store,
        getTagIds:    () => selectedTagIds,
        onTagsChange: ids => { selectedTagIds = ids; },
    });

    meta.append(dueRow, prioRow, projectRow, tagEditor);

    const { el: checklistEl, getChecklist } = renderChecklistWidget({
        initialItems: [],
        allowToggle:  false,
    });

    const actions = document.createElement('div');
    actions.className = 'flex gap-0.5 pt-1';

    const submitBtn = document.createElement('button');
    submitBtn.textContent = 'Add Todo';
    submitBtn.className = 'px-1 py-0.5 rounded-lg bg-black/5 text-black/80 text-sm font-medium hover:bg-black/10 transition-colors';
    submitBtn.addEventListener('click', () => {
        const title = titleInput.value.trim();
        if (!title) {
            titleInput.classList.add('border-red-400');
            titleInput.focus();
            setTimeout(() => titleInput.classList.remove('border-red-400'), 1200);
            return;
        }

        const todo = new Todo({
            title,
            description: descInput.value,
            dueDate:     dateInput.value ? new Date(`${dateInput.value}T12:00:00`).toISOString() : null,
            priority,
            checklist:   getChecklist(),
            tags:        selectedTagIds,
            projectId:   projectSelect.value,
        });

        store.addTodo(todo);
        store.save();
        app.setView('allTodos');
    });

    actions.appendChild(submitBtn);

    el.append(header, titleInput, descInput, meta, checklistEl, actions);
    container.appendChild(el);
}