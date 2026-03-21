export const PRIORITY_OPTS = [
    { value: 'low',    label: 'Low',    active: 'bg-green-500/20 text-green-500 border-green-500/40' },
    { value: 'medium', label: 'Medium', active: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/40' },
    { value: 'high',   label: 'High',   active: 'bg-red-500/20 text-red-500 border-red-500/40' },
];

export const INACTIVE_PRIORITY_BTN = 'border-black/10 text-black/30 hover:text-black/60';

export function metaRow(icon, label) {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-0.5';

    const ic = document.createElement('span');
    ic.className = 'material-symbols-rounded text-base text-black/30 shrink-0';
    ic.textContent = icon;

    const lb = document.createElement('span');
    lb.className = 'text-xs text-black/30 shrink-0 min-w-[4rem]';
    lb.textContent = label;

    row.append(ic, lb);
    return row;
}

export function renderPriorityButtons(container, currentPriority, onChange) {
    PRIORITY_OPTS.forEach(opt => {
        const btn = document.createElement('button');
        btn.dataset.p = opt.value;
        btn.className = `text-xs px-0.5 py-px rounded-lg border transition-colors ${opt.value === currentPriority ? opt.active : INACTIVE_PRIORITY_BTN}`;
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
            btn.blur();
            container.querySelectorAll('button').forEach(b => {
                const o = PRIORITY_OPTS.find(x => x.value === b.dataset.p);
                b.className = `text-xs px-0.5 py-px rounded-lg border transition-colors ${b.dataset.p === opt.value ? o.active : INACTIVE_PRIORITY_BTN}`;
            });
            onChange(opt.value);
        });
        container.appendChild(btn);
    });
}