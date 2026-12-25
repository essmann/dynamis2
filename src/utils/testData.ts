import { v4 as uuidv4 } from 'uuid';
import { subDays, format } from 'date-fns';
import type {
  BodyWeightEntry,
  MeasurementEntry,
  ExerciseLog,
  ExerciseSet,
  WorkoutProgram,
  UserSettings,
} from '../types';

// Helper to generate progressive data with some noise
function generateProgressiveData(
  startValue: number,
  endValue: number,
  days: number,
  noisePercent: number = 0.02
): number[] {
  const values: number[] = [];
  const dailyChange = (endValue - startValue) / days;

  for (let i = 0; i < days; i++) {
    const baseValue = startValue + dailyChange * i;
    const noise = baseValue * noisePercent * (Math.random() * 2 - 1);
    values.push(Math.round((baseValue + noise) * 10) / 10);
  }

  return values;
}

export function generateTestData(settings: UserSettings) {
  const today = new Date();
  const daysOfData = 90; // 3 months of data

  // Generate body weight entries (losing weight scenario: 85kg -> 78kg)
  const startWeight = settings.weightUnit === 'kg' ? 85 : 187;
  const endWeight = settings.weightUnit === 'kg' ? 78 : 172;
  const weightValues = generateProgressiveData(startWeight, endWeight, daysOfData, 0.01);

  const bodyWeightEntries: BodyWeightEntry[] = [];
  // Log weight every 2-3 days
  for (let i = 0; i < daysOfData; i += Math.floor(Math.random() * 2) + 2) {
    const date = subDays(today, daysOfData - i);
    bodyWeightEntries.push({
      id: uuidv4(),
      date: format(date, 'yyyy-MM-dd'),
      weight: weightValues[i],
      unit: settings.weightUnit,
      notes: i === 0 ? 'Starting my fitness journey!' : undefined,
    });
  }

  // Generate measurement entries for different muscle groups
  const measurementConfigs = [
    { typeId: 'biceps', start: 32, end: 36 },      // Growing biceps
    { typeId: 'chest', start: 95, end: 102 },     // Growing chest
    { typeId: 'waist', start: 88, end: 82 },      // Shrinking waist
    { typeId: 'thighs', start: 55, end: 58 },     // Growing thighs
    { typeId: 'shoulders', start: 110, end: 118 }, // Growing shoulders
    { typeId: 'calves', start: 36, end: 38 },     // Growing calves
    { typeId: 'forearms', start: 28, end: 30 },   // Growing forearms
  ];

  // Convert to inches if needed
  const measurementMultiplier = settings.measurementUnit === 'in' ? 0.3937 : 1;

  const measurementEntries: MeasurementEntry[] = [];
  measurementConfigs.forEach((config) => {
    const start = config.start * measurementMultiplier;
    const end = config.end * measurementMultiplier;
    const values = generateProgressiveData(start, end, daysOfData, 0.015);

    // Log measurements weekly
    for (let i = 0; i < daysOfData; i += 7) {
      const date = subDays(today, daysOfData - i);
      measurementEntries.push({
        id: uuidv4(),
        date: format(date, 'yyyy-MM-dd'),
        typeId: config.typeId,
        value: Math.round(values[i] * 10) / 10,
        unit: settings.measurementUnit,
      });
    }
  });

  // Generate exercise logs for key compound lifts
  const exerciseConfigs = [
    { exerciseId: 'bench-press', startWeight: 60, endWeight: 85, reps: [8, 10, 12] },
    { exerciseId: 'squat', startWeight: 80, endWeight: 120, reps: [6, 8, 10] },
    { exerciseId: 'deadlift', startWeight: 100, endWeight: 150, reps: [5, 6, 8] },
    { exerciseId: 'overhead-press', startWeight: 40, endWeight: 55, reps: [8, 10, 12] },
    { exerciseId: 'barbell-row', startWeight: 50, endWeight: 75, reps: [8, 10, 12] },
    { exerciseId: 'barbell-curl', startWeight: 25, endWeight: 35, reps: [10, 12, 15] },
    { exerciseId: 'lat-pulldown', startWeight: 50, endWeight: 70, reps: [10, 12, 15] },
  ];

  // Convert to lbs if needed
  const weightMultiplier = settings.weightUnit === 'lbs' ? 2.2 : 1;

  const exerciseLogs: ExerciseLog[] = [];
  exerciseConfigs.forEach((config) => {
    const startW = config.startWeight * weightMultiplier;
    const endW = config.endWeight * weightMultiplier;
    const weights = generateProgressiveData(startW, endW, daysOfData, 0.02);

    // Log each exercise 2-3 times per week (every 3-4 days)
    for (let i = 0; i < daysOfData; i += Math.floor(Math.random() * 2) + 3) {
      const date = subDays(today, daysOfData - i);
      const weight = Math.round(weights[i] / 2.5) * 2.5; // Round to nearest 2.5

      // Generate 3-4 working sets plus 1-2 warmup sets
      const sets: ExerciseSet[] = [];

      // Warmup sets
      sets.push({
        id: uuidv4(),
        reps: 10,
        weight: Math.round(weight * 0.5 / 2.5) * 2.5,
        unit: settings.weightUnit,
        isWarmup: true,
      });
      sets.push({
        id: uuidv4(),
        reps: 6,
        weight: Math.round(weight * 0.75 / 2.5) * 2.5,
        unit: settings.weightUnit,
        isWarmup: true,
      });

      // Working sets (3-4 sets with decreasing reps as fatigue sets in)
      const numWorkingSets = Math.floor(Math.random() * 2) + 3;
      for (let s = 0; s < numWorkingSets; s++) {
        const repIndex = Math.min(s, config.reps.length - 1);
        const reps = config.reps[repIndex] - Math.floor(Math.random() * 2);
        sets.push({
          id: uuidv4(),
          reps: Math.max(reps, 4),
          weight: weight,
          unit: settings.weightUnit,
          isWarmup: false,
        });
      }

      exerciseLogs.push({
        id: uuidv4(),
        exerciseId: config.exerciseId,
        date: format(date, 'yyyy-MM-dd'),
        sets,
      });
    }
  });

  // Create a sample workout program
  const programs: WorkoutProgram[] = [
    {
      id: uuidv4(),
      name: 'Push Pull Legs',
      description: 'Classic 6-day split for building muscle and strength',
      isActive: true,
      createdAt: format(subDays(today, 90), 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
      days: [
        {
          id: uuidv4(),
          name: 'Push Day',
          exercises: [
            { exerciseId: 'bench-press', targetSets: 4, targetReps: '8-10', restSeconds: 120 },
            { exerciseId: 'overhead-press', targetSets: 3, targetReps: '8-10', restSeconds: 90 },
            { exerciseId: 'incline-bench', targetSets: 3, targetReps: '10-12', restSeconds: 90 },
            { exerciseId: 'lateral-raise', targetSets: 3, targetReps: '12-15', restSeconds: 60 },
            { exerciseId: 'tricep-pushdown', targetSets: 3, targetReps: '12-15', restSeconds: 60 },
          ],
        },
        {
          id: uuidv4(),
          name: 'Pull Day',
          exercises: [
            { exerciseId: 'deadlift', targetSets: 4, targetReps: '5-6', restSeconds: 180 },
            { exerciseId: 'barbell-row', targetSets: 4, targetReps: '8-10', restSeconds: 120 },
            { exerciseId: 'lat-pulldown', targetSets: 3, targetReps: '10-12', restSeconds: 90 },
            { exerciseId: 'face-pull', targetSets: 3, targetReps: '15-20', restSeconds: 60 },
            { exerciseId: 'barbell-curl', targetSets: 3, targetReps: '10-12', restSeconds: 60 },
          ],
        },
        {
          id: uuidv4(),
          name: 'Leg Day',
          exercises: [
            { exerciseId: 'squat', targetSets: 4, targetReps: '6-8', restSeconds: 180 },
            { exerciseId: 'leg-press', targetSets: 3, targetReps: '10-12', restSeconds: 120 },
            { exerciseId: 'leg-curl', targetSets: 3, targetReps: '10-12', restSeconds: 90 },
            { exerciseId: 'leg-extension', targetSets: 3, targetReps: '12-15', restSeconds: 90 },
            { exerciseId: 'calf-raise', targetSets: 4, targetReps: '15-20', restSeconds: 60 },
          ],
        },
      ],
    },
  ];

  return {
    bodyWeightEntries,
    measurementEntries,
    exerciseLogs,
    programs,
  };
}
