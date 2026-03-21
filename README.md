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

- **models** - ES6 classes (Project.js, Todo.js, ChecklistItem.js, Tag.js) with methods
- **store** - Store class holds all application state and exposes mutation methods  
- **services** - StorageService handles reads and writes to localStorage with an async interface, designed to be swappable for a backend API
- **views** - full-page renderer functions that receive `(container, store, params, app)` as arguments
- **components** - Reusable render functions (TodoCard, TodoDetail, TagEditor, etc.) 
- **App** - central controller tha holds the store, manages current view, and exposes `render()` and `setView()`

### State Management

State lives in a single `Store` instance held by `App`. Views and components receive the store as an argument. They never import it directly. Mutations happen in event handlers, which call store methods then explicitly trigger a re-render via `app.render()` or navigate via `app.setView()`.

### Rendering UI

Components (ProjectCard, TodoDetail, TagEditor, etc.) are functions that return HTMLElement instances. Views clear their container and rebuild the DOM on each render call. Components receive `store` and `app` as arguments so they can read data and trigger re-renders without reaching into global state.  

### Data flow

User action -> DOM event handler -> store mutation (store.addTodo / todo.complete / etc.) -> store.save() -> app.render() or app.setView() -> view renderer called with fresh state

## Next steps
- Wire up a backend to persist data across sessions and devices 
- Add auth 
- Add recurring tasks and scheduled reminders 






