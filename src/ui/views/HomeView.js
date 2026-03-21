import { format, differenceInDays, parseISO } from 'date-fns';
import { renderTodoCard } from '../components/TodoCard.js';

export function renderHomeView(container, store, params, app) {

    const wrapper = document.createElement('div');
    wrapper.className = 'flex flex-col gap-2';
    container.appendChild(wrapper);

    const dateEl = document.createElement('p');
    dateEl.className = 'text-xs text-black/40 uppercase tracking-wider mb-0.5';
    dateEl.textContent = format(new Date(), 'EEEE, MMMM d');

    const subtitle = document.createElement('h1');
    subtitle.className = 'text-2xl font-bold';

    const statsRow = document.createElement('div');
    statsRow.className = 'flex flex-wrap gap-0.5';

    const overdueSection = document.createElement('div');

    const cardsRow = document.createElement('div');
    cardsRow.className = 'grid grid-cols-2 gap-1 mt-2';

    const todayCard = makeNavCard('today', 'calendar_today');
    const projectsCard = makeNavCard('projects', 'list_alt');

    todayCard.addEventListener('click', () => app.setView('today'));
    projectsCard.addEventListener('click', () => app.setView('projects'));

    cardsRow.append(todayCard, projectsCard);
    wrapper.append(dateEl, subtitle, statsRow, overdueSection, cardsRow);

    const open = store.todos.filter(t => !t.isComplete());
    const overdue = open.filter(t => t.isOverDue());
    const thisWeek = open.filter(t => {
        if (!t.dueDate) return false;
        const days = differenceInDays(parseISO(t.dueDate), new Date());
        return days >= 0 && days <= 7;
    });
    const todayCount = open.filter(t => t.isDueToday()).length;

    // ── Subtitle + stats ─────────────────────────────────────────────────

    subtitle.textContent = open.length === 0
        ? 'All caught up!'
        : `You have ${open.length} open ${open.length === 1 ? 'todo' : 'todos'}`;

    statsRow.append(
        makePill(`${open.length} open`, false),
        makePill(`${overdue.length} overdue`, overdue.length > 0),
        makePill(`${thisWeek.length} this week`, false),
    );

    if (overdue.length > 0) {
        const heading = document.createElement('h2');
        heading.className = 'text-xs font-semibold uppercase tracking-wider text-red-400 border-b border-red-500/30 pb-0.5 mb-0.5';
        heading.textContent = `Overdue (${overdue.length})`;
        overdueSection.appendChild(heading);

        const list = document.createElement('div');
        list.className = 'flex flex-col gap-0.5';
        overdue.forEach(todo => {
            list.appendChild(renderTodoCard(todo, store, app, () => {
                app.setView('allTodos', { initialId: todo.id });
            }));
        });
        overdueSection.appendChild(list);
    }

    todayCard.querySelector('.nav-card-label').textContent    = `Today · ${todayCount}`;
    projectsCard.querySelector('.nav-card-label').textContent = `Projects · ${store.projects.length}`;
}

function makeNavCard(label, icon) {
    const card = document.createElement('button');
    card.className = 'flex flex-col gap-0.5 p-1.5 rounded-xl bg-black/5 hover:bg-black/10 border border-purple-200 transition-colors text-left';

    const iconEl = document.createElement('span');
    iconEl.className = 'material-symbols-rounded text-black/60';
    iconEl.textContent = icon;

    const labelEl = document.createElement('span');
    labelEl.className = 'nav-card-label text-sm font-semibold';
    labelEl.textContent = label;

    const arrowEl = document.createElement('span');
    arrowEl.className = 'material-symbols-rounded text-black/30 text-xs mt-auto';
    arrowEl.textContent = 'arrow_forward';

    card.append(iconEl, labelEl, arrowEl);
    return card;
}

function makePill(text, isWarning) {
    const pill = document.createElement('span');
    pill.className = isWarning
        ? 'text-s px-0.75 py-0.25 rounded-lg bg-red-500/20 text-red-500'
        : 'text-s px-0.75 py-0.25 rounded-lg bg-black/10 text-black/60';
    pill.textContent = text;
    return pill;
}