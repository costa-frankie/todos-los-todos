import { appState } from '../../state/AppState.js';
import { initThemeSwitcher } from '../../themeSwitcher.js';

const NAV_ITEMS = [
    { label: 'home', view: 'home' },
    { label: 'today', view: 'today' },
    { label: 'add', view: 'newTodo' },
    { label: 'list_alt', view: 'projects' },
    { label: 'assignment_globe', view: 'allTodos' },
];

function buildNavItemsHTML(activeView) {
    return NAV_ITEMS.map(({ label, view }) => {
        const activeClasses = view === activeView
            ? 'font-bold underline'
            : 'opacity-70 hover:opacity-100';
        return `<button class="nav-btn material-symbols-rounded px-1 py-0.5 text-white text-sm ${activeClasses}"
            data-view="${view}">${label}</button>`;
    }).join('');
}

function renderNavItems(container, activeView) {
    const wrapper = container.querySelector('.nav-items-wrapper');
    wrapper.innerHTML = buildNavItemsHTML(activeView);
    wrapper.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => appState.setView(btn.dataset.view));
    });
}

export function initNavBar(container) {
    container.innerHTML = `
        <div class="nav-items-wrapper flex flex-row md:flex-col gap-0.5"></div>
        <button id="theme-toggle"
            class="material-symbols-rounded px-1 py-0.5 text-white text-sm opacity-70 hover:opacity-100 ml-auto md:ml-0 md:mt-auto"
            aria-label="Toggle theme"></button>
    `;

    renderNavItems(container, appState.getCurrentView());
    initThemeSwitcher(container.querySelector('#theme-toggle'));

    appState.channels.viewChanged.subscribe(({ name }) => {
        renderNavItems(container, name);
    });
}
