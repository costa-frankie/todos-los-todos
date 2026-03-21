export function renderTagBadge(tag) {
    const span = document.createElement('span');
    span.className = "inline-block text-xs font-medium px-1 py-0.5 rounded-full bg-black/5 text-black/80";
    span.textContent = tag.title;
    return span;
}
