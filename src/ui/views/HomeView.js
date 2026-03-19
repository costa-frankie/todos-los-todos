import { appState } from '../../state/AppState.js';
import { renderTodoCard } from '../components/TodoCard.js';
import { isDueToday, isOverdue } from '../../utils/dateHelpers.js';
import { format, differenceInDays, parseISO } from 'date-fns';

let todosChangedHandler = null;
let projectsChangedHandler = null;

export function renderHomeView(container) {
    if (todosChangedHandler) {
        appState.channels.todosChanged.unsubscribe(todosChangedHandler);
        todosChangedHandler = null;
    }
    if (projectsChangedHandler) {
        appState.channels.projectsChanged.unsubscribe(projectsChangedHandler);
        projectsChangedHandler = null;
    }

    container.innerHTML = '';

    const dateEl = document.createElement('p');
    dateEl.className = 'text-xs text-black/40 dark:text-white/40 uppercase tracking-wider mb-0.5';
    dateEl.textContent = format(new Date(), 'EEEE, MMMM d');

    const subtitle = document.createElement('h1');
    subtitle.className = 'text-2xl font-bold mb-2';

    const statsRow = document.createElement('div');
    statsRow.className = 'flex flex-wrap gap-0.5 mb-2';

    const overdueSection = document.createElement('div');

    const cardsRow = document.createElement('div');
    cardsRow.className = 'grid grid-cols-2 gap-1 mt-2';

    const todayCard = makeNavCard('today', 'calendar_today');
    const projectsCard = makeNavCard('Projects', 'list_alt');

    todayCard.addEventListener('click', () => appState.setView('today'));
    projectsCard.addEventListener('click', () => appState.setView('projects'));

    cardsRow.append(todayCard, projectsCard);
    container.append(dateEl, subtitle, statsRow, overdueSection, cardsRow);

    function render() {
        const todos    = appState.getTodos();
        const projects = appState.getProjects();
        const tags     = appState.getTags();

        const open = todos.filter(t => t.status !== 'done');
        const overdue = open.filter(t => t.dueDate && isOverdue(t.dueDate));
        const thisWeek = open.filter(t => {
            if (!t.dueDate) return false;
            const days = differenceInDays(parseISO(t.dueDate), new Date());
            return days >= 0 && days <= 7;
        });
        const todayCount = open.filter(t => isDueToday(t.dueDate)).length;

        subtitle.textContent = open.length === 0
            ? 'All caught up!'
            : `You have ${open.length} open ${open.length === 1 ? 'todo' : 'todos'}`;

        statsRow.innerHTML = '';
        statsRow.append(
            makePill(`${open.length} open`, false),
            makePill(`${overdue.length} overdue`, overdue.length > 0),
            makePill(`${thisWeek.length} this week`, false),
        );

        overdueSection.innerHTML = '';
        if (overdue.length > 0) {
            const heading = document.createElement('h2');
            heading.className = 'text-xs font-semibold uppercase tracking-wider text-red-400 border-b border-red-500/30 pb-0.5 mb-0.5';
            heading.textContent = `Overdue (${overdue.length})`;
            overdueSection.appendChild(heading);

            const list = document.createElement('div');
            list.className = 'flex flex-col gap-0.5';
            for (const todo of overdue) {
                const card = renderTodoCard(todo, tags, () => {
                    appState.setView('allTodos', { initialId: todo.id });
                });
                list.appendChild(card);
            }
            overdueSection.appendChild(list);
        }

        todayCard.querySelector('.nav-card-label').textContent = `Today · ${todayCount}`;
        projectsCard.querySelector('.nav-card-label').textContent = `Projects · ${projects.length}`;
    }

    todosChangedHandler = render;
    appState.channels.todosChanged.subscribe(todosChangedHandler);

    projectsChangedHandler = render;
    appState.channels.projectsChanged.subscribe(projectsChangedHandler);

    render();
}

function makeNavCard(label, icon) {
    const card = document.createElement('button');
    card.className = 'flex flex-col gap-0.5 p-1.5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 border border-purple-200 dark:border-white/20 transition-colors text-left';

    const iconEl = document.createElement('span');
    iconEl.className = 'material-symbols-rounded text-black/60 dark:text-white/60';
    iconEl.textContent = icon;

    const labelEl = document.createElement('span');
    labelEl.className = 'nav-card-label text-sm font-semibold';
    labelEl.textContent = label;

    const arrowEl = document.createElement('span');
    arrowEl.className = 'material-symbols-rounded text-black/30 dark:text-white/30 text-xs mt-auto';
    arrowEl.textContent = 'arrow_forward';

    card.append(iconEl, labelEl, arrowEl);
    return card;
}

function makePill(text, isWarning) {
    const pill = document.createElement('span');
    pill.className = isWarning
        ? 'text-s px-0.75 py-0.25 rounded-lg bg-red-500/20 text-red-500 dark:border-1 dark:border-red-500/50'
        : 'text-s px-0.75 py-0.25 rounded-lg bg-black/10 dark:bg-white/10 text-black/60 dark:text-white/60';
    pill.textContent = text;
    return pill;
}
