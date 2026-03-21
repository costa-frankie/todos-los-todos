const NAV_ITEMS = [
    { label: 'Home', icon: 'home', view: 'home' },
    { label: 'Today', icon: 'today', view: 'today' },
    { label: '+ New todo', icon: 'add', view: 'newTodo' },
    { label: 'Projects', icon: 'list_alt', view: 'projects' },
    { label: 'All todos', icon: 'assignment_globe', view: 'allTodos' },
];

export function initNavBar(container, app) {
    function render() {
        container.innerHTML = '';

        const wrapper = document.createElement('div');
        wrapper.className = 'nav-items-wrapper flex flex-row md:flex-col justify-center gap-0.5';

        NAV_ITEMS.forEach(({ icon, label, view }) => {
            const btn = document.createElement('button');
            const isActive = app.currentView === view;
            btn.className = `nav-btn flex flex-col items-center px-1 py-0.5 text-white text-sm transition-opacity ${isActive ? 'opacity-100 font-bold underline' : 'opacity-70 hover:opacity-100'}`;
            btn.addEventListener('click', () => app.setView(view));

            const iconEl = document.createElement('span');
            iconEl.className = 'material-symbols-rounded';
            iconEl.textContent = icon;

            const labelEl = document.createElement('span');
            labelEl.className = 'text-xs';
            labelEl.textContent = label;

            btn.appendChild(iconEl);
            btn.appendChild(labelEl);
            wrapper.appendChild(btn);
        });

        container.appendChild(wrapper);
    }

    render();

    const originalSetView = app.setView.bind(app);
    app.setView = (name, params = {}) => {
        originalSetView(name, params);
        render();
    };
}