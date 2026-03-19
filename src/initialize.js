import { appState } from './state/AppState.js';
import { StorageService } from './services/StorageService.js';

export async function loadAppData() {
    StorageService.init(appState);

    const { todos, projects, tags } = await StorageService.loadAll();
    appState.setTodos(todos);
    appState.setProjects(projects);
    appState.setTags(tags);
}



