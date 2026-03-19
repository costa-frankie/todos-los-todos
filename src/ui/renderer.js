import { appState }                 from '../state/AppState.js';
import { initNavBar }               from './components/NavBar.js';
import { initThemeSwitcher }        from '../themeSwitcher.js';
import { renderHomeView }           from './views/HomeView.js';
import { renderTodayView }          from './views/TodayView.js';
import { renderAllTodosView }       from './views/AllTodosView.js';
import { renderProjectListView }    from './views/ProjectListView.js';
import { renderProjectDetailView }  from './views/ProjectDetailView.js';
import { renderNewTodoView }        from './views/NewTodoView.js';
import { renderNewProjectView }     from './views/NewProjectView.js';

const VIEW_RENDERERS = {
    home:          renderHomeView,
    today:         renderTodayView,
    allTodos:      renderAllTodosView,
    projects:      renderProjectListView,
    projectDetail: renderProjectDetailView,
    newTodo:       renderNewTodoView,
    newProject:    renderNewProjectView,
};

export function initRenderer() {
    const navContainer = document.querySelector('#navbar');
    const contentElement = document.querySelector('#content');

    initNavBar(navContainer);
    initThemeSwitcher(document.querySelector('#theme-toggle'));

    appState.channels.viewChanged.subscribe(({ name, params }) => {
        const render = VIEW_RENDERERS[name];
        render ? render(contentElement, params) : (contentElement.innerHTML = `<p>Unknown view: ${name}</p>`);
    });

    VIEW_RENDERERS[appState.getCurrentView()]?.(contentElement);
}