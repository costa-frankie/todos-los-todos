const THEMES = ['light', 'dark', 'system'];
const ICONS = ['light_mode', 'dark_mode', 'brightness_auto'];

const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

mediaQuery.addEventListener('change', (e) => {
    if (getCurrentTheme() === 'system') {
        document.documentElement.classList.toggle('dark', e.matches);
    }
});

function getCurrentTheme() {
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return 'system';
}

function applyTheme(theme) {
    if (theme === 'system') {
        localStorage.removeItem('theme');
        document.documentElement.classList.toggle('dark', mediaQuery.matches);
    } else {
        localStorage.theme = theme;
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }
}

function nextTheme(current) {
    return THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
}

export function getThemeIcon(theme = getCurrentTheme()) {
    return ICONS[THEMES.indexOf(theme)];
}

export function initThemeSwitcher(button) {
    button.textContent = getThemeIcon();

    button.addEventListener('click', () => {
        const next = nextTheme(getCurrentTheme());
        applyTheme(next);
        button.textContent = getThemeIcon(next);
    });
}
