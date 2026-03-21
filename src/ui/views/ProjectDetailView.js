import { renderTodoCard } from '../components/TodoCard.js';
import { renderTodoDetail } from '../components/TodoDetail.js';
import { renderProjectDetail } from '../components/ProjectDetail.js';
import { DEFAULT_PROJECT_ID } from '../../constants.js';

export function renderProjectDetailView(container, store, params, app) {
    const project = store.getProject(params.projectId);
    
    if (!project) {
        container.innerHTML = `<p class="text-black/30 text-sm">Project not found.</p>`;
        return;
    }

    let selectedTodoId = params.initialId ?? null;
    let isEditingProject = false;

    const wrapper = document.createElement('div');
    wrapper.className = 'flex gap-1 h-full';
    container.appendChild(wrapper);

    const listCol = document.createElement('div');
    wrapper.appendChild(listCol);

    const detailCol = document.createElement('div');

    wrapper.appendChild(detailCol);

    function updateLayout() {
        if (selectedTodoId || isEditingProject) {
            listCol.className   = 'hidden lg:flex lg:flex-1 lg:min-w-0 lg:flex-col';
            detailCol.className = 'flex-1 flex flex-col overflow-y-auto lg:flex-none lg:w-[24rem] lg:border-l lg:border-black/10 lg:pl-1';
        } else {
            listCol.className   = 'flex-1 min-w-0 flex flex-col';
            detailCol.className = 'hidden';
        }
    }

    const header = document.createElement('div');
    header.className = 'flex items-center gap-0.5 mb-1 shrink-0';

    const backBtn = document.createElement('button');
    backBtn.className = 'material-symbols-rounded text-black/50  hover:text-black/80 transition-colors';
    backBtn.textContent = 'arrow_back';
    backBtn.addEventListener('click', () => app.setView('projects'));

    const heading = document.createElement('h1');
    heading.className = 'text-2xl font-bold flex-1 truncate';
    heading.textContent = project.title;

    const editBtn = document.createElement('button');
    editBtn.className = 'material-symbols-rounded text-black/30 hover:text-black/80 transition-colors shrink-0';
    editBtn.textContent = 'edit';
    editBtn.addEventListener('click', openProjectEdit);

    header.append(backBtn, heading, editBtn);

    if (project.description) {
        const descEl = document.createElement('p');
        descEl.className = 'text-sm text-black/50 mb-1 shrink-0';
        descEl.textContent = project.description;
        listCol.append(header, descEl);
    } else {
        listCol.appendChild(header);
    }

    const list = document.createElement('div');
    list.className = 'flex flex-col gap-0.5 overflow-y-auto';
    listCol.appendChild(list);

    function renderList() {
        list.innerHTML = '';

        const todos = store.getTodosForProject(project.id);

        if (todos.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'text-black/30 text-sm mt-1';
            empty.textContent = 'No todos in this project yet. Add some!';
            list.appendChild(empty);
            return;
        }

        todos.forEach(todo => {
            const card = renderTodoCard(todo, store, app, selectTodo);
            if (todo.id === selectedTodoId) {
                card.classList.add('ring-1', 'ring-black/20');
            }
            list.appendChild(card);
        });
    }

    function renderTodoDetailPanel() {
        const todo = store.getTodo(selectedTodoId);
        if (!todo) { closeTodoDetail(); return; }
        detailCol.innerHTML = '';
        detailCol.appendChild(renderTodoDetail(todo, store, app, {
            onClose:  closeTodoDetail,
            onDelete: closeTodoDetail,
        }));
    }

    function selectTodo(todoId) {
        selectedTodoId   = todoId;
        isEditingProject = false;
        updateLayout();
        renderTodoDetailPanel();
        renderList();
    }

    function closeTodoDetail() {
        selectedTodoId = null;
        detailCol.innerHTML = '';
        updateLayout();
        renderList();
    }

    function openProjectEdit() {
        selectedTodoId   = null;
        isEditingProject = true;
        updateLayout();
        detailCol.innerHTML = '';
        detailCol.appendChild(renderProjectDetail(project, store, app, {
            onClose:  closeProjectEdit,
            onDelete: handleDeleteProject,
        }));
    }

    function closeProjectEdit() {
        isEditingProject = false;
        detailCol.innerHTML = '';
        updateLayout();

        const updated = store.getProject(project.id);
        if (updated) {
            heading.textContent = updated.title;
        }

        renderList();
    }

    function handleDeleteProject(projectId) {
        const todoCount = store.getTodosForProject(projectId).length;

        if (todoCount === 0) {
            store.deleteProjectAndTodos(projectId);
            store.save();
            app.setView('projects');
            return;
        }

        const result = window.confirm(
            `This project has ${todoCount} todo${todoCount === 1 ? '' : 's'}.\n\nOK — move todos to "My Todos" project\nCancel — delete todos too`
        );

        if (result) {
            store.deleteProjectMoveTodos(projectId);
        } else {
            store.deleteProjectAndTodos(projectId);
        }

        store.save();
        app.setView('projects');
    }

    updateLayout();
    renderList();
    if (selectedTodoId) renderTodoDetailPanel();
}