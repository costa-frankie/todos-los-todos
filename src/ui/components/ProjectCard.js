import { renderTagBadge } from './TagBadge.js';

const PRIORITY_CLASSES = {
    low:    'bg-green-500',
    medium: 'bg-yellow-400',
    high:   'bg-red-500',
};

export function renderProjectCard(project, projectTodos, store, app, onSelect) {
    const isDone = project.isComplete();

    const card = document.createElement('div');
    card.className = `flex flex-col gap-0.5 p-1 rounded-xl bg-black/5 hover:bg-black/10 transition-colors cursor-pointer ${isDone ? 'opacity-50' : ''}`.trim();

    const header = document.createElement('div');
    header.className = 'flex items-center gap-0.5';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'shrink-0 text-black/60 hover:text-black/80 transition-colors material-symbols-rounded text-xl leading-none';
    toggleBtn.textContent = isDone ? 'task_alt' : 'radio_button_unchecked';
    toggleBtn.addEventListener('click', e => {
        e.stopPropagation();
        project.toggleComplete();
        store.save();
        app.render();
    });

    const title = document.createElement('span');
    title.className = `flex-1 font-medium truncate ${isDone ? 'line-through text-black/40' : 'text-black/80'}`;
    title.textContent = project.title;

    const priorityDot = document.createElement('span');
    priorityDot.className = `shrink-0 w-0.5 h-0.5 rounded-full ${PRIORITY_CLASSES[project.priority] ?? PRIORITY_CLASSES.medium}`;

    header.append(toggleBtn, title, priorityDot);

    const total = projectTodos.length;
    const done  = projectTodos.filter(t => t.isComplete()).length;
    const pct   = total === 0 ? 0 : Math.round((done / total) * 100);

    const progressSection = document.createElement('div');
    progressSection.className = 'flex flex-col gap-px px-px';

    const progressLabel = document.createElement('span');
    progressLabel.className = 'text-xs text-black/40';
    progressLabel.textContent = total === 0 ? 'No todos' : `${done}/${total} done`;

    const progressTrack = document.createElement('div');
    progressTrack.className = 'h-px w-full bg-black/10 rounded-full overflow-hidden';

    const progressFill = document.createElement('div');
    progressFill.className = 'h-full bg-black/30 rounded-full transition-all';
    progressFill.style.width = `${pct}%`;

    progressTrack.appendChild(progressFill);
    progressSection.append(progressLabel, progressTrack);

    card.append(header, progressSection);

    if (project.tags?.length > 0) {
        const tagCluster = document.createElement('div');
        tagCluster.className = 'flex flex-wrap items-center gap-px px-px';
        project.tags.forEach(tagId => {
            const tag = store.getTag(tagId);
            if (tag) tagCluster.appendChild(renderTagBadge(tag));
        });
        card.appendChild(tagCluster);
    }

    card.addEventListener('click', () => onSelect?.(project.id));
    return card;
}