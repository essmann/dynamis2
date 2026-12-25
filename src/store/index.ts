import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  BodyWeightEntry,
  MeasurementType,
  MeasurementEntry,
  Exercise,
  ExerciseLog,
  WorkoutProgram,
  UserSettings,
  ExerciseCategory,
} from '../types';

// Default measurement types
const defaultMeasurementTypes: MeasurementType[] = [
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

// Default exercises
const defaultExercises: Exercise[] = [
  // Chest
  { id: 'bench-press', name: 'Bench Press', category: 'chest', isCustom: false },
  { id: 'incline-bench', name: 'Incline Bench Press', category: 'chest', isCustom: false },
  { id: 'dumbbell-fly', name: 'Dumbbell Fly', category: 'chest', isCustom: false },
  { id: 'push-ups', name: 'Push-ups', category: 'chest', isCustom: false },
  // Back
  { id: 'deadlift', name: 'Deadlift', category: 'back', isCustom: false },
  { id: 'barbell-row', name: 'Barbell Row', category: 'back', isCustom: false },
  { id: 'lat-pulldown', name: 'Lat Pulldown', category: 'back', isCustom: false },
  { id: 'pull-ups', name: 'Pull-ups', category: 'back', isCustom: false },
  // Shoulders
  { id: 'overhead-press', name: 'Overhead Press', category: 'shoulders', isCustom: false },
  { id: 'lateral-raise', name: 'Lateral Raise', category: 'shoulders', isCustom: false },
  { id: 'face-pull', name: 'Face Pull', category: 'shoulders', isCustom: false },
  // Biceps
  { id: 'barbell-curl', name: 'Barbell Curl', category: 'biceps', isCustom: false },
  { id: 'dumbbell-curl', name: 'Dumbbell Curl', category: 'biceps', isCustom: false },
  { id: 'hammer-curl', name: 'Hammer Curl', category: 'biceps', isCustom: false },
  // Triceps
  { id: 'tricep-pushdown', name: 'Tricep Pushdown', category: 'triceps', isCustom: false },
  { id: 'skull-crushers', name: 'Skull Crushers', category: 'triceps', isCustom: false },
  { id: 'dips', name: 'Dips', category: 'triceps', isCustom: false },
  // Legs
  { id: 'squat', name: 'Squat', category: 'legs', isCustom: false },
  { id: 'leg-press', name: 'Leg Press', category: 'legs', isCustom: false },
  { id: 'lunges', name: 'Lunges', category: 'legs', isCustom: false },
  { id: 'leg-curl', name: 'Leg Curl', category: 'legs', isCustom: false },
  { id: 'leg-extension', name: 'Leg Extension', category: 'legs', isCustom: false },
  { id: 'calf-raise', name: 'Calf Raise', category: 'legs', isCustom: false },
  // Core
  { id: 'plank', name: 'Plank', category: 'core', isCustom: false },
  { id: 'crunches', name: 'Crunches', category: 'core', isCustom: false },
  { id: 'leg-raises', name: 'Leg Raises', category: 'core', isCustom: false },
  // Cardio
  { id: 'running', name: 'Running', category: 'cardio', isCustom: false },
  { id: 'cycling', name: 'Cycling', category: 'cardio', isCustom: false },
  { id: 'rowing', name: 'Rowing', category: 'cardio', isCustom: false },
];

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

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // Settings
      settings: {
        weightUnit: 'kg',
        measurementUnit: 'cm',
        darkMode: false,
      },
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      // Body Weight
      bodyWeightEntries: [],
      addBodyWeight: (entry) =>
        set((state) => ({
          bodyWeightEntries: [
            ...state.bodyWeightEntries,
            { ...entry, id: uuidv4() },
          ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        })),
      updateBodyWeight: (id, entry) =>
        set((state) => ({
          bodyWeightEntries: state.bodyWeightEntries
            .map((e) => (e.id === id ? { ...e, ...entry } : e))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        })),
      deleteBodyWeight: (id) =>
        set((state) => ({
          bodyWeightEntries: state.bodyWeightEntries.filter((e) => e.id !== id),
        })),

      // Measurements
      measurementTypes: defaultMeasurementTypes,
      measurementEntries: [],
      addMeasurementType: (name) =>
        set((state) => ({
          measurementTypes: [
            ...state.measurementTypes,
            { id: uuidv4(), name, isCustom: true },
          ],
        })),
      deleteMeasurementType: (id) =>
        set((state) => ({
          measurementTypes: state.measurementTypes.filter((t) => t.id !== id),
          measurementEntries: state.measurementEntries.filter((e) => e.typeId !== id),
        })),
      addMeasurement: (entry) =>
        set((state) => ({
          measurementEntries: [
            ...state.measurementEntries,
            { ...entry, id: uuidv4() },
          ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        })),
      updateMeasurement: (id, entry) =>
        set((state) => ({
          measurementEntries: state.measurementEntries
            .map((e) => (e.id === id ? { ...e, ...entry } : e))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        })),
      deleteMeasurement: (id) =>
        set((state) => ({
          measurementEntries: state.measurementEntries.filter((e) => e.id !== id),
        })),

      // Exercises
      exercises: defaultExercises,
      exerciseLogs: [],
      addExercise: (name, category) =>
        set((state) => ({
          exercises: [
            ...state.exercises,
            { id: uuidv4(), name, category, isCustom: true },
          ],
        })),
      deleteExercise: (id) =>
        set((state) => ({
          exercises: state.exercises.filter((e) => e.id !== id),
          exerciseLogs: state.exerciseLogs.filter((l) => l.exerciseId !== id),
        })),
      addExerciseLog: (log) =>
        set((state) => ({
          exerciseLogs: [
            ...state.exerciseLogs,
            { ...log, id: uuidv4() },
          ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        })),
      updateExerciseLog: (id, log) =>
        set((state) => ({
          exerciseLogs: state.exerciseLogs
            .map((l) => (l.id === id ? { ...l, ...log } : l))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        })),
      deleteExerciseLog: (id) =>
        set((state) => ({
          exerciseLogs: state.exerciseLogs.filter((l) => l.id !== id),
        })),

      // Programs
      programs: [],
      addProgram: (program) =>
        set((state) => ({
          programs: [
            ...state.programs,
            {
              ...program,
              id: uuidv4(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),
      updateProgram: (id, program) =>
        set((state) => ({
          programs: state.programs.map((p) =>
            p.id === id
              ? { ...p, ...program, updatedAt: new Date().toISOString() }
              : p
          ),
        })),
      deleteProgram: (id) =>
        set((state) => ({
          programs: state.programs.filter((p) => p.id !== id),
        })),
      setActiveProgram: (id) =>
        set((state) => ({
          programs: state.programs.map((p) => ({
            ...p,
            isActive: p.id === id,
          })),
        })),
    }),
    {
      name: 'dynamis-storage',
    }
  )
);
