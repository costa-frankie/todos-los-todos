import { createChecklistItem } from '../../models/ChecklistItem.js';

/**
 * A reusable checklist widget.
 * @param {Object}   opts
 * @param {Array}    [opts.initialItems=[]]   - Starting ChecklistItem array
 * @param {function} [opts.onChange]          - Called with updated items after every mutation
 * @param {boolean}  [opts.allowToggle=true]  - Whether checkboxes are shown and interactive
 * @returns {{ el: HTMLElement, getChecklist: function(): Array }}
 */
export function renderChecklistWidget({ initialItems = [], onChange, allowToggle = true } = {}) {
    let items = [...initialItems];

    function notify() { onChange?.(items); }

    const el = document.createElement('div');
    el.className = 'flex flex-col gap-px';

    const clHeader = document.createElement('p');
    clHeader.className = 'text-xs text-black/30 dark:text-white/40 uppercase tracking-wide';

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
                chk.className = `material-symbols-rounded text-base shrink-0 transition-colors ${item.completed ? 'text-black/30 dark:text-white/40' : 'text-black/60 dark:text-white/70 hover:text-black/80 dark:hover:text-white'}`;
                chk.textContent = item.completed ? 'check_box' : 'check_box_outline_blank';
                chk.addEventListener('click', () => {
                    chk.blur();
                    items = items.map(i => i.id === item.id ? { ...i, completed: !i.completed } : i);
                    notify();
                    refresh();
                });
                row.appendChild(chk);
            }

            const lbl = document.createElement('span');
            lbl.className = `flex-1 text-sm ${item.completed ? 'line-through text-black/30 dark:text-white/40' : 'text-black/70 dark:text-white/80'}`;
            lbl.textContent = item.title;

            const rm = document.createElement('button');
            rm.className = 'material-symbols-rounded text-sm text-black/0 dark:text-white/0 group-hover:text-black/20 dark:group-hover:text-white/30 hover:text-red-500 dark:hover:text-red-400 transition-colors';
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
    addIcon.className = 'material-symbols-rounded text-base text-black/20 dark:text-white/30 shrink-0';
    addIcon.textContent = 'add';

    const addInput = document.createElement('input');
    addInput.type = 'text';
    addInput.placeholder = 'Add item…';
    addInput.className = 'flex-1 bg-transparent text-sm text-black/40 dark:text-white/50 placeholder-black/30 dark:placeholder-white/30 outline-none';
    addInput.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        const val = addInput.value.trim();
        if (!val) return;
        items = [...items, createChecklistItem({ title: val })];
        addInput.value = '';
        notify();
        refresh();
    });

    addRow.append(addIcon, addInput);
    el.append(clHeader, clItems, addRow);

    return { el, getChecklist: () => items };
}
