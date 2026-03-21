import { Store } from './store/Store.js'
import { renderHomeView } from './ui/views/HomeView.js';
import { renderTodayView } from './ui/views/TodayView.js';
import { renderAllTodosView } from './ui/views/AllTodosView.js';
import { renderProjectListView } from './ui/views/ProjectListView.js';
import { renderProjectDetailView } from './ui/views/ProjectDetailView.js';
import { renderNewTodoView } from './ui/views/NewTodoView.js';
import { renderNewProjectView } from './ui/views/NewProjectView.js';
import { initNavBar } from './ui/components/NavBar.js';
import { initThemeSwitcher } from './themeSwitcher.js';

const VIEWS = {
    home:               renderHomeView,
    today:              renderTodayView,
    allTodos:           renderAllTodosView,
    projects:           renderProjectListView,
    projectDetail:      renderProjectDetailView,
    newTodo:            renderNewTodoView,
    newProject:         renderNewProjectView,
};

export class App {
    constructor() {
        this.store          = new Store();
        this.container      = document.querySelector('#content');
        this.currentView    = 'home';
        this.viewParams     = {};
    }

    async init() {
        await this.store.load();
        initNavBar(document.querySelector('#navbar'), this);
        initThemeSwitcher(document.querySelector('#theme-toggle'));
        this.render();
    }

    setView(name, params = {}) {
        this.currentView = name;
        this.viewParams = params;
        this.render();
    }

    render() {
        this.container.innerHTML = '';

        const renderView = VIEWS[this.currentView];
        if (!renderView) {
            this.container.innerHTML = `<p>Unknown view: ${this.currentView}</p>`;
            return;
        }

        renderView(this.container, this.store, this.viewParams, this);
    }
}









