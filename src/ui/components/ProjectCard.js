import { appState } from '../../state/AppState.js';
import { renderTagBadge } from './TagBadge.js';

const PRIORITY_CLASSES = {
    low:    'bg-green-500',
    medium: 'bg-yellow-400',
    high:   'bg-red-500',
};

const TAG_CLUSTER_MAX = 5;

/**
 * Renders a single project as a card element.
 * @param {Object}   project      - Project object from appState
 * @param {Array}    projectTodos - Todos pre-filtered to this project
 * @param {Array}    allTags      - All tag objects from appState
 * @param {Function} onSelect     - Called with project.id on click
 * @returns {HTMLElement}
 */
export function renderProjectCard(project, projectTodos, allTags, onSelect) {
    const isDone = project.status === 'done';

    const card = document.createElement('div');
    card.className = `flex flex-col gap-0.5 p-1 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 transition-colors cursor-pointer ${isDone ? 'opacity-50' : ''}`.trim();

    // ── Header: toggle + title + priority dot ────────────────────────────
    const header = document.createElement('div');
    header.className = 'flex items-center gap-0.5';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'shrink-0 text-black/60 dark:text-white/70 hover:text-black/80 dark:hover:text-white transition-colors material-symbols-rounded text-xl leading-none';
    toggleBtn.textContent = isDone ? 'task_alt' : 'radio_button_unchecked';
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        appState.setProjects(appState.getProjects().map(p =>
            p.id === project.id
                ? { ...p, status: isDone ? 'todo' : 'done', completedDate: isDone ? null : new Date().toISOString() }
                : p
        ));
    });

    const title = document.createElement('span');
    title.className = `flex-1 font-medium truncate ${isDone ? 'line-through text-black/40 dark:text-white/50' : 'text-black/80 dark:text-white'}`;
    title.textContent = project.title;

    const priorityDot = document.createElement('span');
    priorityDot.className = `shrink-0 w-0.5 h-0.5 rounded-full ${PRIORITY_CLASSES[project.priority] ?? PRIORITY_CLASSES.medium}`;

    header.append(toggleBtn, title, priorityDot);

    // ── Progress bar ─────────────────────────────────────────────────────
    const total = projectTodos.length;
    const done  = projectTodos.filter(t => t.status === 'done').length;

    const progressSection = document.createElement('div');
    progressSection.className = 'flex flex-col gap-px px-px';

    const progressLabel = document.createElement('span');
    progressLabel.className = 'text-xs text-black/40 dark:text-white/50';
    progressLabel.textContent = total === 0 ? 'No todos' : `${done}/${total} done`;

    const progressTrack = document.createElement('div');
    progressTrack.className = 'h-px w-full bg-black/10 dark:bg-white/15 rounded-full overflow-hidden';

    const progressFill = document.createElement('div');
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    progressFill.className = 'h-full bg-black/30 dark:bg-white/50 rounded-full transition-all';
    progressFill.style.width = `${pct}%`;

    progressTrack.appendChild(progressFill);
    progressSection.append(progressLabel, progressTrack);

    // ── Tag cluster ──────────────────────────────────────────────────────
    const tagCluster = buildTagCluster(project.tags, allTags);

    card.addEventListener('click', () => onSelect?.(project.id));
    card.append(header, progressSection);
    if (tagCluster) card.appendChild(tagCluster);

    return card;
}

function buildTagCluster(tagIds, allTags) {
    if (!tagIds || tagIds.length === 0) return null;

    const tagMap = new Map(allTags.map(t => [t.id, t]));
    const resolved = tagIds.map(id => tagMap.get(id)).filter(Boolean);
    if (resolved.length === 0) return null;

    const cluster = document.createElement('div');
    cluster.className = 'flex flex-wrap items-center gap-px px-px';

    const visible = resolved.slice(0, TAG_CLUSTER_MAX);
    const overflow = resolved.length - TAG_CLUSTER_MAX;

    visible.forEach(tag => cluster.appendChild(renderTagBadge(tag)));

    if (overflow > 0) {
        const more = document.createElement('span');
        more.className = 'text-xs text-black/30 dark:text-white/40';
        more.textContent = `+${overflow} more`;
        cluster.appendChild(more);
    }

    return cluster;
}
