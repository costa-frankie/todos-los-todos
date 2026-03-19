/**
 * Renders a single tag as a small pill badge.
 * @param {Object} tag - { id, title, color }
 * @returns {HTMLElement}
 */

// Was planning on declaring these classes so tailwind picks them up but haven't implemented tag colors yet. 

const COLOR_CLASSES = {
    'tag--default': 'bg-black/15 dark:bg-white/15 text-black/80 dark:text-white/80',
    'tag--red':     'bg-red-500/10 dark:bg-red-500/30 text-red-800 dark:text-red-500',
    'tag--green':   'bg-green-500/30 text-green-200',
    'tag--blue':    'bg-blue-500/30 text-blue-200',
    'tag--yellow':  'bg-yellow-500/30 text-yellow-200',
};

export function renderTagBadge(tag) {
    const span = document.createElement('span');
    span.className = "inline-block text-xs font-medium px-1 py-0.5 rounded-full bg-black/5 dark:bg-white/15 text-black/80 dark:text-white/80";
    span.textContent = tag.title;
    return span;
}
