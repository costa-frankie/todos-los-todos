import './styles/styles.css';
import { loadAppData } from './initialize.js';
import { initRenderer } from './ui/renderer.js';

document.addEventListener('DOMContentLoaded', async () => {
    initRenderer();
    await loadAppData();
})

