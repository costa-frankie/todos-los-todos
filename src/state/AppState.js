import { Observable } from '../utils/Observable.js';

const state = {
    todos: [],
    projects: [],
    tags: [],
    currentView: 'allTodos',
};

const channels = {
    todosChanged: new Observable(),
    projectsChanged: new Observable(),
    tagsChanged: new Observable(),
    viewChanged: new Observable(),
};

function setView(viewName, params = {}) {
    state.currentView = viewName;
    channels.viewChanged.notify({ name: viewName, params });
}

function addTodo(todo) {
    state.todos = [...state.todos, todo];
    channels.todosChanged.notify(state.todos);
}

function setTodos(todos) {
    state.todos = todos;
    channels.todosChanged.notify(state.todos);
}

function setProjects(projects) {
    state.projects = projects;
    channels.projectsChanged.notify(state.projects);
}

function addProject(project) {
    state.projects = [...state.projects, project];
    channels.projectsChanged.notify(state.projects);
}

function addTag(tag) {
    state.tags = [...state.tags, tag];
    channels.tagsChanged.notify(state.tags);
}
function setTags(tags) {
    state.tags = tags;
    channels.tagsChanged.notify(state.tags);
}

function getTodos() { return [...state.todos]; }
function getProjects() { return [...state.projects]; }
function getTags() { return [...state.tags]; }
function getCurrentView() { return state.currentView; }

export const appState = {
    channels,
    setView, addTodo, setTodos, addProject, setProjects, addTag, setTags, getTodos, getProjects, getTags, getCurrentView,
}