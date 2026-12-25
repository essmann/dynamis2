# Architecture Overview

Dynamis is a React-based single-page application (SPA) built with modern web technologies. This document outlines the application structure and design decisions.

## Tech Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| React | UI framework | 18.x |
| TypeScript | Type safety | 5.x |
| Vite | Build tool | 5.x |
| Tailwind CSS | Styling | 3.x |
| Zustand | State management | 4.x |
| React Router | Navigation | 6.x |
| Recharts | Charts/graphs | 2.x |
| Lucide React | Icons | Latest |
| date-fns | Date utilities | 3.x |
| uuid | ID generation | 9.x |

## Project Structure

```
dynamis/
├── docs/                    # Documentation
│   ├── features/           # User feature docs
│   ├── technical/          # Technical docs
│   └── development/        # Dev guides
├── public/                  # Static assets
│   └── dynamis.svg         # App icon
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Layout.tsx      # Main app layout
│   │   ├── Modal.tsx       # Modal dialog
│   │   └── EmptyState.tsx  # Empty state placeholder
│   ├── pages/              # Route pages
│   │   ├── Dashboard.tsx   # Home dashboard
│   │   ├── Weight.tsx      # Body weight tracking
│   │   ├── Measurements.tsx # Body measurements
│   │   ├── Exercises.tsx   # Exercise progress
│   │   ├── Programs.tsx    # Workout programs
│   │   └── Settings.tsx    # App settings
│   ├── store/              # State management
│   │   └── index.ts        # Zustand store
│   ├── types/              # TypeScript definitions
│   │   └── index.ts        # All app types
│   ├── utils/              # Utility functions
│   │   └── testData.ts     # Test data generator
│   ├── App.tsx             # Root component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── index.html              # HTML template
├── package.json            # Dependencies
├── tailwind.config.js      # Tailwind config
├── tsconfig.json           # TypeScript config
└── vite.config.ts          # Vite config
```

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                        UI Layer                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                    Pages                             │    │
│  │  Dashboard | Weight | Measurements | Exercises | ... │    │
│  └─────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                 Components                           │    │
│  │        Layout | Modal | EmptyState | Charts          │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                     State Layer                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Zustand Store                           │    │
│  │   Settings | Weight | Measurements | Exercises | ... │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                   Persistence Layer                          │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              localStorage                            │    │
│  │          (via Zustand persist middleware)            │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Design Principles

### 1. Component-Based Architecture

- Pages are composed of reusable components
- Each component has a single responsibility
- Props are typed with TypeScript interfaces

### 2. Centralized State Management

- All app state lives in a single Zustand store
- State is persisted to localStorage automatically
- Components access state via the `useStore` hook

### 3. Type Safety

- All data structures have TypeScript interfaces
- Props and state are fully typed
- Compile-time error checking

### 4. Responsive Design

- Mobile-first approach with Tailwind CSS
- Breakpoints: mobile (default), md (768px+)
- Adaptive navigation (bottom nav vs sidebar)

### 5. Offline-First

- No backend server required
- All data stored locally
- Works without internet connection

## Data Flow

```
User Action
    │
    ▼
Page Component
    │
    ├──► Zustand Store (useStore)
    │         │
    │         ▼
    │    State Update
    │         │
    │         ▼
    │    localStorage (auto-persist)
    │
    ▼
UI Re-render
```

## Routing

Routes are defined in `App.tsx` using React Router:

| Path | Component | Description |
|------|-----------|-------------|
| `/` | Dashboard | Home with overview |
| `/weight` | Weight | Body weight tracking |
| `/measurements` | Measurements | Body measurements |
| `/exercises` | Exercises | Exercise progress |
| `/programs` | Programs | Workout programs |
| `/settings` | Settings | App configuration |

## Styling Approach

### Tailwind CSS

- Utility-first CSS framework
- Custom theme in `tailwind.config.js`
- Component classes in `index.css`

### Custom Classes

```css
.card      /* Card container with shadow */
.btn-primary   /* Primary action button */
.btn-secondary /* Secondary action button */
.btn-danger    /* Destructive action button */
.input     /* Form input styling */
.label     /* Form label styling */
```

### Theme Colors

- **Primary**: Sky blue (`#0ea5e9`)
- **Accent**: Fuchsia (`#d946ef`)
- **Success**: Green
- **Danger**: Red
- **Neutral**: Gray scale

## Performance Considerations

### Bundle Size

- Vite tree-shaking removes unused code
- Recharts is the largest dependency (~200KB)
- Consider lazy loading for larger apps

### Re-renders

- Zustand minimizes unnecessary re-renders
- Components only subscribe to needed state slices
- Memoization used where beneficial

### Data Size

- localStorage has ~5-10MB limit
- Typical usage well under 1MB
- UUID-based IDs are compact

## Security

### Data Protection

- All data stored locally (no transmission)
- No authentication (no credentials to protect)
- Export files contain all user data

### Input Validation

- Form inputs have type constraints
- Numbers validated before storage
- Dates use native date picker

## Extensibility

### Adding New Features

1. Define types in `types/index.ts`
2. Add state/actions to `store/index.ts`
3. Create page component in `pages/`
4. Add route in `App.tsx`
5. Add navigation in `Layout.tsx`

### Adding New Exercise Types

- Add to `defaultExercises` array in store
- Categorize appropriately

### Adding New Measurement Types

- Add to `defaultMeasurementTypes` array in store
- Or use custom measurement feature

## Future Considerations

- PWA support with service worker
- Cloud sync option
- Data visualization enhancements
- Workout timer/rest tracking
- Social features
