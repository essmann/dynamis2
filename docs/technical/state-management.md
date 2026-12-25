# State Management

Dynamis uses Zustand for state management with persistence to localStorage. This document covers the store structure and usage.

## Overview

Zustand is a lightweight state management library that provides:
- Simple API with hooks
- Built-in persistence middleware
- TypeScript support
- Minimal boilerplate

## Store Location

```
src/store/index.ts
```

## Store Structure

```typescript
interface AppState {
  // Settings
  settings: UserSettings;
  updateSettings: (settings: Partial<UserSettings>) => void;

  // Body Weight
  bodyWeightEntries: BodyWeightEntry[];
  addBodyWeight: (entry: Omit<BodyWeightEntry, 'id'>) => void;
  updateBodyWeight: (id: string, entry: Partial<BodyWeightEntry>) => void;
  deleteBodyWeight: (id: string) => void;

  // Measurements
  measurementTypes: MeasurementType[];
  measurementEntries: MeasurementEntry[];
  addMeasurementType: (name: string) => void;
  deleteMeasurementType: (id: string) => void;
  addMeasurement: (entry: Omit<MeasurementEntry, 'id'>) => void;
  updateMeasurement: (id: string, entry: Partial<MeasurementEntry>) => void;
  deleteMeasurement: (id: string) => void;

  // Exercises
  exercises: Exercise[];
  exerciseLogs: ExerciseLog[];
  addExercise: (name: string, category: ExerciseCategory) => void;
  deleteExercise: (id: string) => void;
  addExerciseLog: (log: Omit<ExerciseLog, 'id'>) => void;
  updateExerciseLog: (id: string, log: Partial<ExerciseLog>) => void;
  deleteExerciseLog: (id: string) => void;

  // Programs
  programs: WorkoutProgram[];
  addProgram: (program: Omit<WorkoutProgram, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProgram: (id: string, program: Partial<WorkoutProgram>) => void;
  deleteProgram: (id: string) => void;
  setActiveProgram: (id: string | null) => void;
}
```

## Using the Store

### Import

```typescript
import { useStore } from '../store';
```

### Reading State

```typescript
function MyComponent() {
  // Get specific state slices
  const settings = useStore((state) => state.settings);
  const bodyWeightEntries = useStore((state) => state.bodyWeightEntries);
  
  // Or destructure multiple values
  const { exercises, exerciseLogs } = useStore();
  
  return <div>...</div>;
}
```

### Calling Actions

```typescript
function MyComponent() {
  const addBodyWeight = useStore((state) => state.addBodyWeight);
  
  const handleSubmit = () => {
    addBodyWeight({
      date: '2024-01-15',
      weight: 75.5,
      unit: 'kg',
      notes: 'Morning weight',
    });
  };
  
  return <button onClick={handleSubmit}>Add</button>;
}
```

## State Slices

### Settings

```typescript
interface UserSettings {
  weightUnit: 'kg' | 'lbs';
  measurementUnit: 'cm' | 'in';
  darkMode: boolean;
}

// Actions
updateSettings(settings: Partial<UserSettings>)
```

### Body Weight

```typescript
interface BodyWeightEntry {
  id: string;
  date: string;        // ISO date (YYYY-MM-DD)
  weight: number;
  unit: 'kg' | 'lbs';
  notes?: string;
}

// Actions
addBodyWeight(entry: Omit<BodyWeightEntry, 'id'>)
updateBodyWeight(id: string, entry: Partial<BodyWeightEntry>)
deleteBodyWeight(id: string)
```

### Measurements

```typescript
interface MeasurementType {
  id: string;
  name: string;
  isCustom: boolean;
}

interface MeasurementEntry {
  id: string;
  date: string;
  typeId: string;
  value: number;
  unit: 'cm' | 'in';
  notes?: string;
}

// Actions
addMeasurementType(name: string)
deleteMeasurementType(id: string)
addMeasurement(entry: Omit<MeasurementEntry, 'id'>)
updateMeasurement(id: string, entry: Partial<MeasurementEntry>)
deleteMeasurement(id: string)
```

### Exercises

```typescript
interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  isCustom: boolean;
}

interface ExerciseLog {
  id: string;
  exerciseId: string;
  date: string;
  sets: ExerciseSet[];
  notes?: string;
}

interface ExerciseSet {
  id: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
  rpe?: number;
  isWarmup?: boolean;
}

// Actions
addExercise(name: string, category: ExerciseCategory)
deleteExercise(id: string)
addExerciseLog(log: Omit<ExerciseLog, 'id'>)
updateExerciseLog(id: string, log: Partial<ExerciseLog>)
deleteExerciseLog(id: string)
```

### Programs

```typescript
interface WorkoutProgram {
  id: string;
  name: string;
  description?: string;
  days: WorkoutDay[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface WorkoutDay {
  id: string;
  name: string;
  exercises: ProgramExercise[];
}

interface ProgramExercise {
  exerciseId: string;
  targetSets: number;
  targetReps: string;
  restSeconds?: number;
  notes?: string;
}

// Actions
addProgram(program: Omit<WorkoutProgram, 'id' | 'createdAt' | 'updatedAt'>)
updateProgram(id: string, program: Partial<WorkoutProgram>)
deleteProgram(id: string)
setActiveProgram(id: string | null)
```

## Persistence

### Configuration

```typescript
export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // ... state and actions
    }),
    {
      name: 'dynamis-storage',  // localStorage key
    }
  )
);
```

### How It Works

1. On store initialization, state is hydrated from localStorage
2. On every state change, the entire store is persisted
3. Data is serialized as JSON

### localStorage Key

```
dynamis-storage
```

### Storage Format

```json
{
  "state": {
    "settings": { ... },
    "bodyWeightEntries": [ ... ],
    "measurementTypes": [ ... ],
    "measurementEntries": [ ... ],
    "exercises": [ ... ],
    "exerciseLogs": [ ... ],
    "programs": [ ... ]
  },
  "version": 0
}
```

## Default Data

### Default Measurement Types

```typescript
const defaultMeasurementTypes = [
  { id: 'biceps', name: 'Biceps', isCustom: false },
  { id: 'chest', name: 'Chest', isCustom: false },
  { id: 'waist', name: 'Waist', isCustom: false },
  { id: 'hips', name: 'Hips', isCustom: false },
  { id: 'thighs', name: 'Thighs', isCustom: false },
  { id: 'calves', name: 'Calves', isCustom: false },
  { id: 'forearms', name: 'Forearms', isCustom: false },
  { id: 'neck', name: 'Neck', isCustom: false },
  { id: 'shoulders', name: 'Shoulders', isCustom: false },
];
```

### Default Exercises

25+ exercises across categories:
- Chest: Bench Press, Incline Bench, Dumbbell Fly, Push-ups
- Back: Deadlift, Barbell Row, Lat Pulldown, Pull-ups
- Shoulders: Overhead Press, Lateral Raise, Face Pull
- Biceps: Barbell Curl, Dumbbell Curl, Hammer Curl
- Triceps: Tricep Pushdown, Skull Crushers, Dips
- Legs: Squat, Leg Press, Lunges, Leg Curl, Leg Extension, Calf Raise
- Core: Plank, Crunches, Leg Raises
- Cardio: Running, Cycling, Rowing

## Best Practices

### Selecting State

```typescript
// ✅ Good - only subscribes to what's needed
const settings = useStore((state) => state.settings);

// ❌ Avoid - subscribes to entire store
const store = useStore();
```

### Action Patterns

```typescript
// Adding with auto-generated ID
addBodyWeight: (entry) =>
  set((state) => ({
    bodyWeightEntries: [
      ...state.bodyWeightEntries,
      { ...entry, id: uuidv4() },
    ],
  })),

// Updating by ID
updateBodyWeight: (id, entry) =>
  set((state) => ({
    bodyWeightEntries: state.bodyWeightEntries.map((e) =>
      e.id === id ? { ...e, ...entry } : e
    ),
  })),

// Deleting by ID
deleteBodyWeight: (id) =>
  set((state) => ({
    bodyWeightEntries: state.bodyWeightEntries.filter((e) => e.id !== id),
  })),
```

### Sorting

Entries are sorted by date after add/update:

```typescript
.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
```

## Debugging

### View Store State

```typescript
// In browser console
JSON.parse(localStorage.getItem('dynamis-storage'))
```

### Reset Store

```typescript
// In browser console
localStorage.removeItem('dynamis-storage');
location.reload();
```

### Direct State Access

```typescript
// Get current state without subscription
const state = useStore.getState();

// Set state directly (rarely needed)
useStore.setState({ settings: newSettings });
```
