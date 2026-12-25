# Data Models

All TypeScript type definitions for Dynamis. These types define the structure of data throughout the application.

## Location

```
src/types/index.ts
```

## Body Weight

### BodyWeightEntry

Represents a single body weight measurement.

```typescript
interface BodyWeightEntry {
  id: string;           // Unique identifier (UUID)
  date: string;         // ISO date string (YYYY-MM-DD)
  weight: number;       // Weight value
  unit: 'kg' | 'lbs';   // Unit of measurement
  notes?: string;       // Optional notes
}
```

**Example:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "date": "2024-01-15",
  "weight": 75.5,
  "unit": "kg",
  "notes": "Morning weight, fasted"
}
```

## Measurements

### MeasurementType

Defines a type of body measurement (e.g., biceps, chest).

```typescript
interface MeasurementType {
  id: string;           // Unique identifier
  name: string;         // Display name
  isCustom: boolean;    // true if user-created
}
```

**Example:**
```json
{
  "id": "biceps",
  "name": "Biceps",
  "isCustom": false
}
```

### MeasurementEntry

A single measurement record.

```typescript
interface MeasurementEntry {
  id: string;           // Unique identifier (UUID)
  date: string;         // ISO date string
  typeId: string;       // References MeasurementType.id
  value: number;        // Measurement value
  unit: 'cm' | 'in';    // Unit of measurement
  notes?: string;       // Optional notes
}
```

**Example:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "date": "2024-01-15",
  "typeId": "biceps",
  "value": 35.5,
  "unit": "cm",
  "notes": "Flexed, cold"
}
```

## Exercises

### ExerciseCategory

Enum of exercise categories.

```typescript
type ExerciseCategory = 
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'core'
  | 'cardio'
  | 'other';
```

### Exercise

Defines an exercise type.

```typescript
interface Exercise {
  id: string;                   // Unique identifier
  name: string;                 // Display name
  category: ExerciseCategory;   // Category
  isCustom: boolean;            // true if user-created
}
```

**Example:**
```json
{
  "id": "bench-press",
  "name": "Bench Press",
  "category": "chest",
  "isCustom": false
}
```

### ExerciseSet

A single set within a workout.

```typescript
interface ExerciseSet {
  id: string;           // Unique identifier (UUID)
  reps: number;         // Number of repetitions
  weight: number;       // Weight used
  unit: 'kg' | 'lbs';   // Unit of measurement
  rpe?: number;         // Rate of Perceived Exertion (1-10)
  isWarmup?: boolean;   // true if warmup set
}
```

**Example:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "reps": 8,
  "weight": 80,
  "unit": "kg",
  "isWarmup": false
}
```

### ExerciseLog

A workout log for a specific exercise.

```typescript
interface ExerciseLog {
  id: string;           // Unique identifier (UUID)
  exerciseId: string;   // References Exercise.id
  date: string;         // ISO date string
  sets: ExerciseSet[];  // Array of sets performed
  notes?: string;       // Optional workout notes
}
```

**Example:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "exerciseId": "bench-press",
  "date": "2024-01-15",
  "sets": [
    { "id": "...", "reps": 10, "weight": 40, "unit": "kg", "isWarmup": true },
    { "id": "...", "reps": 8, "weight": 80, "unit": "kg", "isWarmup": false },
    { "id": "...", "reps": 8, "weight": 80, "unit": "kg", "isWarmup": false },
    { "id": "...", "reps": 7, "weight": 80, "unit": "kg", "isWarmup": false }
  ],
  "notes": "Good session, slight shoulder tightness"
}
```

## Workout Programs

### ProgramExercise

An exercise within a workout program day.

```typescript
interface ProgramExercise {
  exerciseId: string;    // References Exercise.id
  targetSets: number;    // Target number of sets
  targetReps: string;    // Target reps (e.g., "8-12")
  restSeconds?: number;  // Rest time between sets
  notes?: string;        // Exercise-specific notes
}
```

**Example:**
```json
{
  "exerciseId": "bench-press",
  "targetSets": 4,
  "targetReps": "8-10",
  "restSeconds": 120,
  "notes": "Focus on slow negative"
}
```

### WorkoutDay

A single day within a workout program.

```typescript
interface WorkoutDay {
  id: string;                    // Unique identifier (UUID)
  name: string;                  // Day name (e.g., "Push Day")
  exercises: ProgramExercise[];  // Exercises for this day
}
```

**Example:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440004",
  "name": "Push Day",
  "exercises": [
    { "exerciseId": "bench-press", "targetSets": 4, "targetReps": "8-10" },
    { "exerciseId": "overhead-press", "targetSets": 3, "targetReps": "8-10" }
  ]
}
```

### WorkoutProgram

A complete workout program.

```typescript
interface WorkoutProgram {
  id: string;            // Unique identifier (UUID)
  name: string;          // Program name
  description?: string;  // Optional description
  days: WorkoutDay[];    // Array of workout days
  isActive: boolean;     // true if currently active program
  createdAt: string;     // ISO timestamp
  updatedAt: string;     // ISO timestamp
}
```

**Example:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440005",
  "name": "Push Pull Legs",
  "description": "Classic 6-day split",
  "days": [
    { "id": "...", "name": "Push Day", "exercises": [...] },
    { "id": "...", "name": "Pull Day", "exercises": [...] },
    { "id": "...", "name": "Leg Day", "exercises": [...] }
  ],
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-15T12:00:00.000Z"
}
```

## Settings

### UserSettings

User preferences.

```typescript
interface UserSettings {
  weightUnit: 'kg' | 'lbs';        // Weight unit preference
  measurementUnit: 'cm' | 'in';    // Measurement unit preference
  darkMode: boolean;               // Dark mode enabled
}
```

**Example:**
```json
{
  "weightUnit": "kg",
  "measurementUnit": "cm",
  "darkMode": true
}
```

## ID Generation

All `id` fields use UUID v4 format:

```typescript
import { v4 as uuidv4 } from 'uuid';

const id = uuidv4();
// "550e8400-e29b-41d4-a716-446655440000"
```

## Date Formats

All dates use ISO 8601 format:

| Field | Format | Example |
|-------|--------|---------|
| date | YYYY-MM-DD | "2024-01-15" |
| createdAt | ISO timestamp | "2024-01-15T12:00:00.000Z" |
| updatedAt | ISO timestamp | "2024-01-15T12:00:00.000Z" |

## Type Relationships

```
UserSettings (standalone)

MeasurementType ◄─── MeasurementEntry.typeId

Exercise ◄─── ExerciseLog.exerciseId
         ◄─── ProgramExercise.exerciseId

WorkoutProgram
    └── WorkoutDay[]
            └── ProgramExercise[]
                    └── exerciseId → Exercise

ExerciseLog
    └── ExerciseSet[]
```

## Validation Rules

### Weight/Measurements
- Values must be positive numbers
- Decimal precision: 1 place (0.1)

### Reps
- Must be positive integers
- Minimum: 1

### Dates
- Must be valid ISO date strings
- Cannot be in the future (for logs)

### Names
- Required (non-empty)
- Trimmed of whitespace

### Sets Array
- At least one set required for exercise logs
- Warmup sets optional
