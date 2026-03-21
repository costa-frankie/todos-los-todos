import { ChecklistItem } from '../../models/ChecklistItem.js';

export function renderChecklistWidget({ initialItems = [], onChange, allowToggle = true } = {}) {
    let items = initialItems.map(item =>
        item instanceof ChecklistItem ? item : ChecklistItem.fromJSON(item)
    );

    function notify() { onChange?.(items); }

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-px';

    const clHeader = document.createElement('p');
    clHeader.className = 'text-xs text-black/30 uppercase tracking-wide';

    const clItems = document.createElement('div');
    clItems.className = 'flex flex-col gap-px';

    function refresh() {
        const doneCount = items.filter(i => i.completed).length;
        clHeader.textContent = items.length > 0
            ? `Checklist · ${doneCount}/${items.length}`
            : 'Checklist';

        clItems.innerHTML = '';

        items.forEach(item => {
            const row = document.createElement('div');
            row.className = 'flex items-center gap-0.5 group';

            if (allowToggle) {
                const chk = document.createElement('button');
                chk.className = `material-symbols-rounded text-base shrink-0 transition-colors ${item.completed ? 'text-black/30' : 'text-black/60 hover:text-black/80'}`;
                chk.textContent = item.completed ? 'check_box' : 'check_box_outline_blank';
                chk.addEventListener('click', () => {
                    chk.blur();
                    item.toggle();
                    notify();
                    refresh();
                });
                row.appendChild(chk);
            }

            const lbl = document.createElement('span');
            lbl.className = `flex-1 text-sm ${item.completed ? 'line-through text-black/30' : 'text-black/70'}`;
            lbl.textContent = item.title;

            const rm = document.createElement('button');
            rm.className = 'material-symbols-rounded text-sm text-black/0 group-hover:text-black/20 hover:text-red-500 transition-colors';
            rm.textContent = 'close';
            rm.addEventListener('click', () => {
                rm.blur();
                items = items.filter(i => i.id !== item.id);
                notify();
                refresh();
            });

            row.append(lbl, rm);
            clItems.appendChild(row);
        });
    }

    refresh();

    const addRow = document.createElement('div');
    addRow.className = 'flex items-center gap-0.5 mt-px';

    const addIcon = document.createElement('span');
    addIcon.className = 'material-symbols-rounded text-base text-black/20 shrink-0';
    addIcon.textContent = 'add';

    const addInput = document.createElement('input');
    addInput.type = 'text';
    addInput.placeholder = 'Add item…';
    addInput.className = 'flex-1 bg-transparent text-sm text-black/40 placeholder-black/30 outline-none';
    addInput.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        const val = addInput.value.trim();
        if (!val) return;
        items = [...items, new ChecklistItem({ title: val })];
        addInput.value = '';
        notify();
        refresh();
    });

    addRow.append(addIcon, addInput);
    el.append(clHeader, clItems, addRow);

    return { el, getChecklist: () => items };
}