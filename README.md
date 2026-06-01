# Pomodoro Time Manager

A simple, colorful Pomodoro timer website for better time management. Built with React, Tailwind CSS, and offline-first capability. Designed for individuals (students, professionals, freelancers) who want to boost their productivity using the Pomodoro Technique.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture Design](#architecture-design)
- [Component Reference](#component-reference)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Customization](#customization)
- [Browser Support](#browser-support)

---

## Features

### Core Pomodoro Timer
- **25-minute work sessions** with customizable duration
- **5-minute short breaks** after each work session
- **15-minute long breaks** after every 4 pomodoros
- **Visual circular progress indicator** with animated SVG ring
- **Auto-switch** between work and break sessions
- **Session counter dots** showing progress toward long break

### Task Management
- **Add tasks** with estimated pomodoro count
- **Edit and delete tasks** with confirmation dialogs
- **Mark tasks complete** with checkbox toggle
- **Persistent storage** via IndexedDB (survives browser restart)

### Notifications & Alerts
- **Audio notifications** using Web Audio API (no external files needed)
- **Browser notifications** with permission handling
- **Visual in-app fallback** when browser notifications are denied
- **Distinct sounds** for work completion vs break completion

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `Space` | Start / Pause timer |
| `R` | Reset current timer |
| `S` | Skip to next session |
| `N` | Add new task |
| `Escape` | Cancel task form |

### Offline-First PWA
- **Service worker** for caching static assets
- **IndexedDB** for all data persistence
- **PWA manifest** for home screen installation
- **Works fully offline** with no internet connection

### Colorful UI
- **Green** (`#10b981`) for work sessions
- **Blue** (`#3b82f6`) for short breaks
- **Purple** (`#8b5cf6`) for long breaks
- **Smooth animations** and hover effects
- **Responsive design** for mobile, tablet, and desktop

---

## Technology Stack

### Frontend Framework
| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18.2.0 | UI component library |
| **React DOM** | 18.2.0 | DOM rendering |

### Build & Dev Tools
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Vite** | 4.4.5 | Build tool and dev server |
| **@vitejs/plugin-react** | 4.0.3 | React Fast Refresh support |
| **vite-plugin-pwa** | 0.16.5 | PWA generation and service worker |
| **Workbox** | 7.0.0 | Service worker caching strategies |

### Styling
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Tailwind CSS** | 3.3.3 | Utility-first CSS framework |
| **PostCSS** | 8.4.27 | CSS transformation |
| **Autoprefixer** | 10.4.14 | Vendor prefix automation |

### Data & State
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Dexie.js** | 3.2.4 | IndexedDB wrapper for data persistence |
| **React Context** | (built-in) | Global state management |
| **useReducer** | (built-in) | Complex state logic |

### Additional
| Technology | Version | Purpose |
|-----------|---------|---------|
| **prop-types** | 15.8.1 | Runtime prop type validation |

---

## Architecture Design

### High-Level Architecture

```
+----------------------------------------------------------+
|                     Presentation Layer                    |
|  +-------------+  +------------+  +-------------------+  |
|  |    Timer     |  |   Tasks    |  |  Layout (Header)  |  |
|  |  Components  |  | Components |  |    Components     |  |
|  +------+------+  +-----+------+  +-------------------+  |
|         |               |                                 |
+---------|---------------|---------------------------------+
          |               |
+---------|---------------|---------------------------------+
|         |          State Layer                             |
|  +------+------+  +-----+------+                          |
|  |   useTimer  |  |  useTasks  |                          |
|  |    Hook     |  |    Hook    |                          |
|  +------+------+  +-----+------+                          |
|         |               |                                 |
|  +------+---------------+------+                          |
|  |      AppContext (Provider)  |                          |
|  |   useReducer + useContext   |                          |
|  +------+------+----------------+                          |
|         |                                                |
+---------|------------------------------------------------+
          |
+---------|------------------------------------------------+
|         |          Data Layer                              |
|  +------+------+  +-----+------+  +----------+           |
|  |   useStorage |  |   db.js    |  |  notify  |           |
|  |    Hook      |  |  (Dexie)   |  |   .js    |           |
|  +------+------+  +-----+------+  +----------+           |
|         |               |               |                  |
|  +------+---------------+---------------+------+           |
|  |              IndexedDB (Browser)            |           |
|  +--------------------------------------------+           |
+----------------------------------------------------------+
          |
+---------|------------------------------------------------+
|         |          Offline Layer                           |
|  +------+------+  +-----------+  +--------------+         |
|  |  Service     |  |  PWA      |  |  Workbox     |         |
|  |  Worker      |  |  Manifest |  |  Caching     |         |
|  +-------------+  +-----------+  +--------------+         |
+----------------------------------------------------------+
```

### Data Flow

```
User Action (click/keyboard)
        |
        v
Component (Timer/Task)
        |
        v
Hook (useTimer/useTasks)
        |
        v
AppContext (dispatch action)
        |
        v
Reducer (updates state)
        |
        v
IndexedDB (persists data)
        |
        v
UI Re-render (React reconciliation)
```

### State Management Pattern

The app uses **React Context + useReducer** for centralized state management:

```
AppContext
├── State
│   ├── timer: { mode, timeRemaining, isRunning, sessionsCompleted }
│   ├── tasks: [{ id, title, estimatedPomodoros, completed, ... }]
│   ├── settings: { workDuration, shortBreakDuration, ... }
│   └── loading: boolean
│
└── Actions
    ├── updateSettings(newSettings)
    ├── updateTimer(timerUpdate)
    ├── incrementSessions()
    ├── resetSessions()
    ├── addTask(taskData)
    ├── updateTask(id, changes)
    ├── deleteTask(id)
    └── completeTask(id, completed)
```

### Timer State Machine

```
                +-----------+
                |    IDLE   |
                +-----+-----+
                      |
              start() |
                      v
                +-----+-----+
        +------>|  RUNNING  |<------+
        |       +-----+-----+       |
        |             |             |
     pause()    time=0    skip()   |
        |             |             |
        v             v             |
  +-----+-----+ +----+------+      |
  |  PAUSED   | | COMPLETED |------+
  +-----------+ +-----------+
                      |
              switchSession()
                      |
              +-------+-------+
              |               |
              v               v
        work?           break?
```

---

## Component Reference

### Timer Components (`src/components/Timer/`)

#### `Timer.jsx`
The main timer component that orchestrates the entire timer functionality.

| Feature | Description |
|---------|-------------|
| Session tabs | Switch between Work, Short Break, Long Break |
| Settings loading | Fetches durations from IndexedDB on mount |
| Auto-switch | Automatically transitions between sessions |
| Session dots | Visual indicator of completed pomodoros |

#### `CircularProgress.jsx`
SVG-based circular progress indicator with gradient strokes.

| Prop | Type | Description |
|------|------|-------------|
| `progress` | number | Completion percentage (0-100) |
| `timeRemaining` | number | Seconds remaining |
| `size` | number | SVG dimensions in pixels (default: 280) |
| `strokeWidth` | number | Ring thickness (default: 12) |
| `color` | string | Theme color key |
| `isRunning` | boolean | Controls glow animation |

#### `TimerControls.jsx`
Start, pause, reset, and skip buttons with keyboard shortcut hints.

| Prop | Type | Description |
|------|------|-------------|
| `isRunning` | boolean | Current timer state |
| `onStart` | function | Start timer callback |
| `onPause` | function | Pause timer callback |
| `onReset` | function | Reset timer callback |
| `onSkip` | function | Skip to next session |
| `sessionType` | string | Current session for color matching |

### Task Components (`src/components/Tasks/`)

#### `TaskForm.jsx`
Form for adding and editing tasks with validation.

| Field | Type | Validation |
|-------|------|------------|
| `title` | text | Required, max 100 chars |
| `estimatedPomodoros` | number | Min 1, Max 20 |

#### `TaskItem.jsx`
Individual task row with completion toggle and action buttons.

| Prop | Type | Description |
|------|------|-------------|
| `task` | object | Task data from IndexedDB |
| `onEdit` | function | Edit task callback |
| `onDelete` | function | Delete task callback |
| `onComplete` | function | Toggle completion callback |

#### `TaskList.jsx`
Container component with empty state handling.

### Custom Hooks (`src/hooks/`)

#### `useTimer(settings)`
Manages the Pomodoro timer logic with session switching.

**Returns:**
| Property | Type | Description |
|----------|------|-------------|
| `sessionType` | string | Current session type |
| `timeRemaining` | number | Seconds remaining |
| `totalTime` | number | Total session duration |
| `progress` | number | Completion percentage |
| `isRunning` | boolean | Timer running state |
| `completedSessions` | number | Pomodoros completed |
| `start` | function | Start the timer |
| `pause` | function | Pause the timer |
| `reset` | function | Reset current session |
| `skip` | function | Skip to next session |
| `setSession` | function | Manually switch session type |

#### `useTasks()`
Handles CRUD operations for tasks via IndexedDB.

**Returns:**
| Property | Type | Description |
|----------|------|-------------|
| `tasks` | array | All tasks from database |
| `addTask` | function | Add a new task |
| `updateTask` | function | Update task by ID |
| `deleteTask` | function | Delete task by ID |
| `completeTask` | function | Toggle task completion |
| `loading` | boolean | Data loading state |

#### `useStorage()`
Generic IndexedDB wrapper for key-value storage.

**Returns:**
| Property | Type | Description |
|----------|------|-------------|
| `get` | function | Retrieve a value by key |
| `set` | function | Store a key-value pair |
| `remove` | function | Delete a key |
| `clear` | function | Clear all settings |

### Utilities (`src/utils/`)

#### `db.js`
Dexie.js database configuration with three stores:

| Store | Schema | Description |
|-------|--------|-------------|
| `tasks` | `++id, title, completed, createdAt` | Task records |
| `sessions` | `++id, taskId, type, duration, startTime, endTime` | Session history |
| `settings` | `key, value` | App configuration |

**Exported objects:**
- `taskDB` - Task CRUD operations
- `sessionDB` - Session tracking operations
- `settingsDB` - Settings persistence

#### `notifications.js`
Audio and visual notification system.

| Function | Description |
|----------|-------------|
| `notify(sessionType, soundEnabled)` | Main notification handler |
| `playSound(sessionType)` | Play audio alert |
| `requestNotificationPermission()` | Request browser permission |
| `showNotification(title, options)` | Show browser/desktop notification |

**Audio generation:**
- Work complete: Two-tone ascending (C5 -> E5)
- Break complete: Three-tone descending (E5 -> C5 -> A4)

### Context (`src/context/`)

#### `AppContext.jsx`
Global state provider with useReducer pattern.

**Provides:**
- `state` - Current application state
- `actions` - Functions to modify state
- Automatic settings persistence to IndexedDB
- Task synchronization via useTasks hook

---

## Project Structure

```
TimeManagementUsingOpenCode/
├── public/
│   ├── favicon.svg                    # App favicon (SVG)
│   ├── sw.js                          # Custom service worker
│   └── icons/
│       ├── icon-192x192.svg           # PWA icon 192px
│       └── icon-512x512.svg           # PWA icon 512px
│
├── src/
│   ├── components/
│   │   ├── Timer/
│   │   │   ├── Timer.jsx              # Main timer container
│   │   │   ├── TimerControls.jsx      # Start/pause/reset buttons
│   │   │   └── CircularProgress.jsx   # SVG progress ring
│   │   │
│   │   └── Tasks/
│   │       ├── TaskList.jsx           # Task list with empty state
│   │       ├── TaskItem.jsx           # Individual task row
│   │       └── TaskForm.jsx           # Add/edit task form
│   │
│   ├── hooks/
│   │   ├── useTimer.js                # Pomodoro timer logic
│   │   ├── useTasks.js                # Task CRUD operations
│   │   └── useStorage.js              # IndexedDB wrapper
│   │
│   ├── context/
│   │   └── AppContext.jsx             # Global state management
│   │
│   ├── utils/
│   │   ├── db.js                      # Dexie.js database setup
│   │   └── notifications.js           # Audio/visual alerts
│   │
│   ├── App.jsx                        # Root component
│   ├── main.jsx                       # Entry point
│   └── index.css                      # Global styles + Tailwind
│
├── index.html                         # HTML template
├── package.json                       # Dependencies
├── vite.config.js                     # Vite + PWA config
├── tailwind.config.js                 # Tailwind theme
├── postcss.config.js                  # PostCSS config
├── README.md                          # This file
└── project-conversation.txt           # Project planning log
```

---

## Getting Started

### Prerequisites

- **Node.js** 16+ (recommended: 18+)
- **npm** 8+ or **yarn** 1.22+

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd TimeManagementUsingOpenCode

# Install dependencies
npm install
```

### Development

```bash
# Start dev server with hot reload
npm run dev
```

Opens at `http://localhost:5173`

### Production Build

```bash
# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

Preview opens at `http://localhost:4173`

### Build Output

```
dist/
├── assets/
│   ├── index-[hash].js      # Bundled JavaScript (~245KB)
│   └── index-[hash].css     # Bundled CSS (~19KB)
├── icons/
├── index.html
├── manifest.webmanifest     # PWA manifest
├── registerSW.js            # Service worker registration
├── sw.js                    # Service worker
└── workbox-[hash].js        # Workbox runtime
```

---

## Customization

### Timer Durations

Edit `src/hooks/useTimer.js` to change default durations:

```javascript
const SESSION_TYPES = {
  work:       { label: 'Work',        defaultDuration: 25 * 60 },  // 25 minutes
  shortBreak: { label: 'Short Break', defaultDuration: 5 * 60 },   // 5 minutes
  longBreak:  { label: 'Long Break',  defaultDuration: 15 * 60 },  // 15 minutes
};
```

### Theme Colors

Edit `tailwind.config.js` to customize the color palette:

```javascript
colors: {
  pomodoro: {
    work:              '#10b981',  // Green
    'work-light':      '#34d399',
    break:             '#3b82f6',  // Blue
    'break-light':     '#60a5fa',
    'long-break':      '#8b5cf6',  // Purple
    'long-break-light':'#a78bfa',
    background:        '#f8fafc',
    surface:           '#ffffff',
    text:              '#1e293b',
    'text-light':      '#64748b',
  }
}
```

### Database

The IndexedDB database (`PomodoroTimeManager`) is configured in `src/utils/db.js`. To reset all data, clear browser storage for the site.

---

## Browser Support

| Browser | Minimum Version |
|---------|----------------|
| Chrome | 60+ |
| Firefox | 55+ |
| Safari | 11+ |
| Edge | 79+ |

### APIs Used
- IndexedDB (via Dexie.js)
- Web Audio API
- Notification API
- Service Workers
- CSS Custom Properties

---

## License

This project is licensed under the MIT License.
