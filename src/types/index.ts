// Body Weight
export interface BodyWeightEntry {
  id: string;
  date: string; // ISO date string
  weight: number;
  unit: 'kg' | 'lbs';
  notes?: string;
}

// Body Measurements
export interface MeasurementType {
  id: string;
  name: string;
  isCustom: boolean;
}

export interface MeasurementEntry {
  id: string;
  date: string;
  typeId: string;
  value: number;
  unit: 'cm' | 'in';
  notes?: string;
}

// Exercises
export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  isCustom: boolean;
}

export type ExerciseCategory = 
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'core'
  | 'cardio'
  | 'other';

// Exercise Sets & Progress
export interface ExerciseSet {
  id: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
  rpe?: number; // Rate of Perceived Exertion (1-10)
  isWarmup?: boolean;
}

export interface ExerciseLog {
  id: string;
  exerciseId: string;
  date: string;
  sets: ExerciseSet[];
  notes?: string;
}

// Workout Programs
export interface ProgramExercise {
  exerciseId: string;
  targetSets: number;
  targetReps: string; // e.g., "8-12" or "10"
  restSeconds?: number;
  notes?: string;
}

export interface WorkoutDay {
  id: string;
  name: string;
  exercises: ProgramExercise[];
}

export interface WorkoutProgram {
  id: string;
  name: string;
  description?: string;
  days: WorkoutDay[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Settings
export interface UserSettings {
  weightUnit: 'kg' | 'lbs';
  measurementUnit: 'cm' | 'in';
  darkMode: boolean;
}
