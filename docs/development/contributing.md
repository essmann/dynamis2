# Contributing to Dynamis

Thank you for your interest in contributing to Dynamis! This guide will help you get started.

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/dynamis.git
   cd dynamis
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start development server:
   ```bash
   npm run dev
   ```

## Development Workflow

### Branch Naming

Use descriptive branch names:

```
feature/add-workout-timer
fix/weight-graph-tooltip
docs/update-readme
refactor/exercise-store
```

### Commit Messages

Follow conventional commits:

```
feat: add workout timer component
fix: correct weight unit conversion
docs: update installation guide
style: format exercise page
refactor: simplify store actions
test: add weight tracking tests
chore: update dependencies
```

### Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Run build to check for errors:
   ```bash
   npm run build
   ```
4. Update documentation if needed
5. Submit a pull request with a clear description

## Code Style

### TypeScript

- Use explicit types for function parameters
- Use interfaces for object shapes
- Use type imports for type-only imports:
  ```typescript
  import type { BodyWeightEntry } from '../types';
  ```

### React

- Use functional components with hooks
- Destructure props
- Use meaningful component names
- Keep components focused (single responsibility)

### Tailwind CSS

- Use utility classes
- Use custom classes from `index.css` for common patterns
- Mobile-first responsive design
- Support dark mode with `dark:` variants

### File Organization

```
src/
├── components/     # Reusable UI components
├── pages/          # Route page components
├── store/          # State management
├── types/          # TypeScript types
├── utils/          # Utility functions
└── hooks/          # Custom React hooks (if needed)
```

## Adding Features

### Adding a New Page

1. Create component in `src/pages/`:
   ```tsx
   // src/pages/NewFeature.tsx
   export function NewFeature() {
     return <div>New Feature</div>;
   }
   ```

2. Add route in `App.tsx`:
   ```tsx
   <Route path="new-feature" element={<NewFeature />} />
   ```

3. Add navigation in `Layout.tsx`:
   ```tsx
   { to: '/new-feature', icon: IconName, label: 'New Feature' },
   ```

### Adding State

1. Define types in `types/index.ts`
2. Add state and actions in `store/index.ts`
3. Use in components with `useStore`

### Adding a Component

1. Create component in `src/components/`
2. Export from component file
3. Import where needed
4. Document in `docs/technical/components.md`

## Documentation

When adding features:

1. Update relevant user docs in `docs/features/`
2. Update technical docs if architecture changes
3. Add code comments for complex logic
4. Update README if needed

## Testing

### Manual Testing

1. Test on desktop (Chrome, Firefox, Edge)
2. Test on mobile (or mobile emulator)
3. Test dark mode
4. Test with empty state
5. Test with large datasets

### Build Testing

```bash
# Type check
npx tsc --noEmit

# Full build
npm run build

# Preview production build
npm run preview
```

## Common Tasks

### Add a New Exercise

Add to `defaultExercises` in `store/index.ts`:

```typescript
{ id: 'exercise-id', name: 'Exercise Name', category: 'category', isCustom: false },
```

### Add a New Measurement Type

Add to `defaultMeasurementTypes` in `store/index.ts`:

```typescript
{ id: 'type-id', name: 'Type Name', isCustom: false },
```

### Add a New Setting

1. Add to `UserSettings` interface in `types/index.ts`
2. Add default value in store
3. Add UI in `Settings.tsx`

## Troubleshooting

### Build Errors

- Check for TypeScript errors with `npx tsc --noEmit`
- Use `type` imports for type-only imports
- Check for unused variables

### State Issues

- Clear localStorage: `localStorage.removeItem('dynamis-storage')`
- Check console for errors
- Verify store structure

### Styling Issues

- Check Tailwind classes are valid
- Verify dark mode classes
- Check responsive breakpoints

## Questions?

Open an issue on GitHub for:
- Bug reports
- Feature requests
- Questions
- Discussion

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
