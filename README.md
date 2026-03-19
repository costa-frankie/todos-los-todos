# Todos los todos

A web application for managing todos and projects. 

## Core Features

- Create todos with a title, description, due date, priority and tags 
- Organize todos into projects
- Attach checklists to todos to create sub-tasks
- Mark todo status as to do / complete

## Views 

- **Home** - Dashboard with open todo count, overdue count, todos due this week 
- **Today** - A list of todos due today or without a due date, sorted by priority 
- **New Todo** - A form to add new todos with a title, description and other optional properties 
- **Projects** - a responsive grid of all the projects with completion progress based on the number of todos remaining to be completed 
- **All Todos** - A list of all todos with filters based on todo status (All, Active, Done)  

## Dev Notes

### Tech stack
- **Vanilla Javascript** - leverages DOM manipulation to render different views 
- **Webpack** - for bundling and dev server with hot reload
- **Tailwind CSS 4** - utility-first styling with PostCSS
- **local storage** - currently used for client-side persistence

### Architecture

- **models** - pure factory functions (createTodo, createProject, etc.)
- **services** - StorageService allows read/write to/from localStorage
- **AppState** - centralized state management with pub/sub channels
- **views** - full-page renderers for HomeView, TodayView, AllTodosView, etc.
- **components** - Reusable render functions (TodoCard, TodoDetail, TagEditor, etc.) 

### State Management

State lives in a single `AppState` object. I wrote a small `Observable` class that implements an "observer" or "pub/sub" pattern. Each state aspect (`todos`, `projects`, `tags`, `currentView`) has a corresponding channel. Views subscribe to relevant channels and re-render when state changes. `StorageService` also subscribes to persist changes to `localStorage` automatically. 

### Rendering UI

Components (ProjectCard, TodoDetail, TagEditor, etc.) are functions that return HTMLElement instances. Views clear the relevant container and rebuild the DOM on each state change. 

### Data flow

User action -> DOM event handler -> appState.setDealyMaDoo(newValue) -> Observable.notify() -> subscribed views re-render -> StorageService syncs to localStorage

## Next steps
- Wire up a backend to persist data across sessions and devices 
- Add auth 
- Add recurring tasks and scheduled reminders 






