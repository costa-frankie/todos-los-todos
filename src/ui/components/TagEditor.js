import { Tag }            from '../../models/Tag.js';
import { renderTagBadge } from './TagBadge.js';

export function renderTagEditor({ store, getTagIds, onTagsChange }) {
    const section = document.createElement('div');
    section.className = 'flex items-start gap-0.5';

    const icon = document.createElement('span');
    icon.className = 'material-symbols-rounded text-base text-black/30 shrink-0 mt-0.5';
    icon.textContent = 'label';

    const lbl = document.createElement('span');
    lbl.className = 'text-xs text-black/30 shrink-0 min-w-[4rem] mt-0.5';
    lbl.textContent = 'Tags';

    const content = document.createElement('div');
    content.className = 'flex flex-col gap-px flex-1 min-w-0';

    const pills = document.createElement('div');
    pills.className = 'flex flex-wrap gap-px';

    function refreshPills() {
        pills.innerHTML = '';
        getTagIds().forEach(id => {
            const tag = store.getTag(id);
            if (!tag) return;

            const pill = renderTagBadge(tag);
            pill.classList.add('inline-flex', 'items-center', 'gap-0.5');

            const rm = document.createElement('button');
            rm.className = 'material-symbols-rounded text-[10px] leading-none opacity-60 hover:opacity-100 transition-opacity';
            rm.textContent = 'close';
            rm.addEventListener('click', () => {
                rm.blur();
                onTagsChange(getTagIds().filter(tid => tid !== id));
                refreshPills();
            });

            pill.appendChild(rm);
            pills.appendChild(pill);
        });
    }

    refreshPills();

    const inputWrap = document.createElement('div');
    inputWrap.className = 'relative';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Add tag…';
    input.className = 'w-full bg-transparent text-xs text-black/40 placeholder-black/30 outline-none';

    const dropdown = document.createElement('div');
    dropdown.className = 'absolute left-0 top-full z-10 mt-px bg-white border border-black/10 rounded-lg shadow-lg overflow-hidden min-w-[8rem] hidden';

    function buildDropdown(query) {
        const q          = query.toLowerCase();
        const currentIds = getTagIds();
        const matches    = store.tags.filter(t =>
            !currentIds.includes(t.id) && t.title.toLowerCase().includes(q)
        );

        dropdown.innerHTML = '';

        matches.forEach(tag => {
            const item = document.createElement('button');
            item.className = 'flex w-full items-center px-2 py-1 text-xs text-black/70 hover:bg-black/5 text-left';
            item.textContent = tag.title;
            item.addEventListener('mousedown', e => { e.preventDefault(); addTagById(tag.id); });
            dropdown.appendChild(item);
        });

        const exactMatch = store.tags.find(t => t.title.toLowerCase() === q);
        if (query && !exactMatch) {
            const createItem = document.createElement('button');
            createItem.className = 'flex w-full items-center px-2 py-1 text-xs text-black/30 hover:bg-black/5 text-left italic';
            createItem.textContent = `Create "${query}"`;
            createItem.addEventListener('mousedown', e => { e.preventDefault(); createAndAddTag(query); });
            dropdown.appendChild(createItem);
        }

        dropdown.classList.toggle('hidden', dropdown.children.length === 0);
    }

    function hideDropdown() {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
    }

    function addTagById(id) {
        if (!getTagIds().includes(id)) {
            onTagsChange([...getTagIds(), id]);
            refreshPills();
        }
        input.value = '';
        hideDropdown();
    }

    function createAndAddTag(title) {
        const newTag = new Tag({ title });
        store.addTag(newTag);
        store.save();
        addTagById(newTag.id);
    }

    input.addEventListener('input', () => {
        const q = input.value.trim();
        q ? buildDropdown(q) : hideDropdown();
    });

    input.addEventListener('keydown', e => {
        if (e.key === 'Escape') { hideDropdown(); input.blur(); return; }
        if (e.key === 'Enter') {
            const q = input.value.trim();
            if (!q) return;
            const existing = store.tags.find(t => t.title.toLowerCase() === q.toLowerCase());
            existing ? addTagById(existing.id) : createAndAddTag(q);
        }
    });

    input.addEventListener('blur', () => setTimeout(hideDropdown, 150));

    inputWrap.append(input, dropdown);
    content.append(pills, inputWrap);
    section.append(icon, lbl, content);
    return section;
}