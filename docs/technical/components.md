# Components

Reusable UI components in Dynamis. These components are used across multiple pages.

## Location

```
src/components/
```

## Layout

The main application layout with navigation.

### File
```
src/components/Layout.tsx
```

### Usage

```tsx
// Used as a route wrapper in App.tsx
<Route path="/" element={<Layout />}>
  <Route index element={<Dashboard />} />
  {/* other routes */}
</Route>
```

### Features

- **Desktop sidebar**: Fixed left navigation (visible at md+ breakpoint)
- **Mobile header**: Fixed top bar with app title
- **Mobile bottom nav**: Fixed bottom navigation bar
- **Content area**: Scrollable main content with padding
- **Responsive**: Automatically switches between mobile/desktop layouts

### Structure

```
┌─────────────────────────────────────────────┐
│  Mobile Header (mobile only)                │
├─────────────────────────────────────────────┤
│          │                                  │
│  Desktop │      Main Content                │
│  Sidebar │      (Outlet)                    │
│          │                                  │
│          │                                  │
├─────────────────────────────────────────────┤
│  Mobile Bottom Nav (mobile only)            │
└─────────────────────────────────────────────┘
```

### Navigation Items

```typescript
const navItems = [
  { to: '/', icon: Activity, label: 'Dashboard' },
  { to: '/weight', icon: Scale, label: 'Weight' },
  { to: '/measurements', icon: Ruler, label: 'Measurements' },
  { to: '/exercises', icon: Dumbbell, label: 'Exercises' },
  { to: '/programs', icon: ClipboardList, label: 'Programs' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];
```

---

## Modal

A reusable modal dialog component.

### File
```
src/components/Modal.tsx
```

### Props

```typescript
interface ModalProps {
  isOpen: boolean;      // Control modal visibility
  onClose: () => void;  // Called when modal should close
  title: string;        // Modal title
  children: ReactNode;  // Modal content
}
```

### Usage

```tsx
import { Modal } from '../components/Modal';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="My Modal"
      >
        <p>Modal content goes here</p>
        <button onClick={() => setIsOpen(false)}>Close</button>
      </Modal>
    </>
  );
}
```

### Features

- **Backdrop**: Semi-transparent overlay with blur effect
- **Close on backdrop click**: Click outside to close
- **Close button**: X button in header
- **Body scroll lock**: Prevents background scrolling when open
- **Centered**: Vertically and horizontally centered
- **Responsive**: Max-width with padding on mobile
- **Scrollable**: Content scrolls if too tall

### Styling

- Max width: 448px (max-w-md)
- Max height: 90vh
- Rounded corners
- Shadow
- Dark mode support

---

## EmptyState

A placeholder component for empty lists/states.

### File
```
src/components/EmptyState.tsx
```

### Props

```typescript
interface EmptyStateProps {
  icon: ReactNode;      // Icon to display
  title: string;        // Main message
  description: string;  // Secondary message
  action?: ReactNode;   // Optional action button
}
```

### Usage

```tsx
import { EmptyState } from '../components/EmptyState';
import { Scale } from 'lucide-react';

function WeightList() {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<Scale className="w-8 h-8" />}
        title="No weight entries yet"
        description="Start tracking your body weight to see your progress over time."
        action={
          <button onClick={handleAdd} className="btn-primary">
            Add Your First Entry
          </button>
        }
      />
    );
  }

  return <div>{/* entries list */}</div>;
}
```

### Features

- Centered layout
- Icon in circular background
- Title and description text
- Optional action button

---

## Common Patterns

### Form in Modal

```tsx
<Modal isOpen={isOpen} onClose={onClose} title="Add Entry">
  <form onSubmit={handleSubmit} className="space-y-4">
    <div>
      <label className="label">Field Name</label>
      <input type="text" className="input" value={value} onChange={...} />
    </div>
    
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onClose} className="btn-secondary flex-1">
        Cancel
      </button>
      <button type="submit" className="btn-primary flex-1">
        Save
      </button>
    </div>
  </form>
</Modal>
```

### Conditional Empty State

```tsx
{data.length > 0 ? (
  <div className="card">
    {/* data list */}
  </div>
) : (
  <div className="card">
    <EmptyState
      icon={<Icon />}
      title="No data yet"
      description="Add your first entry."
      action={<button className="btn-primary">Add</button>}
    />
  </div>
)}
```

---

## CSS Classes

Utility classes defined in `src/index.css`:

### Card

```css
.card {
  @apply bg-white dark:bg-gray-800 rounded-xl shadow-sm 
         border border-gray-200 dark:border-gray-700 p-4 md:p-6;
}
```

### Buttons

```css
.btn-primary {
  @apply bg-primary-600 hover:bg-primary-700 text-white 
         font-medium py-2 px-4 rounded-lg transition-colors 
         disabled:opacity-50 disabled:cursor-not-allowed;
}

.btn-secondary {
  @apply bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 
         dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 
         font-medium py-2 px-4 rounded-lg transition-colors;
}

.btn-danger {
  @apply bg-red-600 hover:bg-red-700 text-white 
         font-medium py-2 px-4 rounded-lg transition-colors;
}
```

### Form Elements

```css
.input {
  @apply w-full px-3 py-2 bg-white dark:bg-gray-800 
         border border-gray-300 dark:border-gray-600 rounded-lg 
         focus:ring-2 focus:ring-primary-500 focus:border-transparent 
         outline-none transition-all text-gray-900 dark:text-gray-100;
}

.label {
  @apply block text-sm font-medium text-gray-700 
         dark:text-gray-300 mb-1;
}
```

---

## Third-Party Components

### Recharts

Used for data visualization:

```tsx
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

<ResponsiveContainer width="100%" height="100%">
  <LineChart data={data}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="date" />
    <YAxis domain={['auto', 'auto']} />
    <Tooltip />
    <Line type="monotone" dataKey="value" stroke="#0ea5e9" />
  </LineChart>
</ResponsiveContainer>
```

### Lucide React

Icon library:

```tsx
import { Scale, Plus, Edit2, Trash2 } from 'lucide-react';

<Scale className="w-5 h-5" />
<Plus className="w-5 h-5" />
```

Common icons used:
- Navigation: Activity, Scale, Ruler, Dumbbell, ClipboardList, Settings
- Actions: Plus, Edit2, Trash2, Download, Upload
- UI: ChevronDown, ChevronRight, X, Check
- Status: TrendingUp, TrendingDown, Minus
