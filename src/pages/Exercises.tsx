import { useState, useMemo } from 'react';
import { useStore } from '../store';
import { format, parseISO } from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Plus, Dumbbell, Trash2, Edit2, PlusCircle, TrendingUp } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import type { ExerciseCategory, ExerciseLog, ExerciseSet } from '../types';
import { v4 as uuidv4 } from 'uuid';

const CATEGORIES: { value: ExerciseCategory; label: string }[] = [
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'biceps', label: 'Biceps' },
  { value: 'triceps', label: 'Triceps' },
  { value: 'legs', label: 'Legs' },
  { value: 'core', label: 'Core' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'other', label: 'Other' },
];

export function Exercises() {
  const {
    exercises,
    exerciseLogs,
    addExercise,
    deleteExercise,
    addExerciseLog,
    updateExerciseLog,
    deleteExerciseLog,
    settings,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'all'>('all');
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<ExerciseLog | null>(null);

  const [newExercise, setNewExercise] = useState({ name: '', category: 'other' as ExerciseCategory });
  const [logFormData, setLogFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
    sets: [{ id: uuidv4(), reps: 0, weight: 0, unit: settings.weightUnit, isWarmup: false }] as ExerciseSet[],
  });

  // Filter exercises by category
  const filteredExercises = useMemo(() => {
    if (selectedCategory === 'all') return exercises;
    return exercises.filter((e) => e.category === selectedCategory);
  }, [exercises, selectedCategory]);

  // Get logs for selected exercise
  const selectedExerciseLogs = useMemo(() => {
    if (!selectedExercise) return [];
    return exerciseLogs.filter((l) => l.exerciseId === selectedExercise);
  }, [exerciseLogs, selectedExercise]);

  // Calculate 1RM progress for selected exercise (Brzycki formula)
  const progressData = useMemo(() => {
    return selectedExerciseLogs.map((log) => {
      const bestSet = log.sets
        .filter((s) => !s.isWarmup)
        .reduce((best, set) => {
          const estimated1RM = set.weight * (36 / (37 - set.reps));
          const best1RM = best.weight * (36 / (37 - best.reps));
          return estimated1RM > best1RM ? set : best;
        }, log.sets[0] || { weight: 0, reps: 1 });

      const estimated1RM = bestSet ? bestSet.weight * (36 / (37 - bestSet.reps)) : 0;

      return {
        date: format(parseISO(log.date), 'MMM d'),
        fullDate: log.date,
        estimated1RM: Math.round(estimated1RM * 10) / 10,
        bestWeight: bestSet?.weight || 0,
        bestReps: bestSet?.reps || 0,
      };
    });
  }, [selectedExerciseLogs]);

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExercise || logFormData.sets.length === 0) return;

    const validSets = logFormData.sets.filter((s) => s.reps > 0);
    if (validSets.length === 0) return;

    if (editingLog) {
      updateExerciseLog(editingLog.id, {
        date: logFormData.date,
        sets: validSets,
        notes: logFormData.notes || undefined,
      });
    } else {
      addExerciseLog({
        exerciseId: selectedExercise,
        date: logFormData.date,
        sets: validSets,
        notes: logFormData.notes || undefined,
      });
    }

    closeLogModal();
  };

  const closeLogModal = () => {
    setIsLogModalOpen(false);
    setEditingLog(null);
    setLogFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
      sets: [{ id: uuidv4(), reps: 0, weight: 0, unit: settings.weightUnit, isWarmup: false }],
    });
  };

  const handleExerciseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExercise.name.trim()) return;

    addExercise(newExercise.name.trim(), newExercise.category);
    setNewExercise({ name: '', category: 'other' });
    setIsExerciseModalOpen(false);
  };

  const openEditLogModal = (log: ExerciseLog) => {
    setEditingLog(log);
    setLogFormData({
      date: log.date,
      notes: log.notes || '',
      sets: log.sets.length > 0 ? log.sets : [{ id: uuidv4(), reps: 0, weight: 0, unit: settings.weightUnit, isWarmup: false }],
    });
    setIsLogModalOpen(true);
  };

  const handleDeleteLog = (id: string) => {
    if (confirm('Are you sure you want to delete this workout log?')) {
      deleteExerciseLog(id);
    }
  };

  const handleDeleteExercise = (id: string) => {
    const exercise = exercises.find((e) => e.id === id);
    if (!exercise?.isCustom) {
      alert('Cannot delete built-in exercises.');
      return;
    }
    if (confirm(`Delete "${exercise.name}" and all its logs?`)) {
      deleteExercise(id);
      if (selectedExercise === id) {
        setSelectedExercise('');
      }
    }
  };

  const addSet = () => {
    setLogFormData({
      ...logFormData,
      sets: [...logFormData.sets, { id: uuidv4(), reps: 0, weight: 0, unit: settings.weightUnit, isWarmup: false }],
    });
  };

  const updateSet = (index: number, field: keyof ExerciseSet, value: number | boolean | string) => {
    const newSets = [...logFormData.sets];
    newSets[index] = { ...newSets[index], [field]: value };
    setLogFormData({ ...logFormData, sets: newSets });
  };

  const removeSet = (index: number) => {
    setLogFormData({
      ...logFormData,
      sets: logFormData.sets.filter((_, i) => i !== index),
    });
  };

  const selectedExerciseName = exercises.find((e) => e.id === selectedExercise)?.name || '';

  // Get latest PR
  const latestPR = progressData.length > 0 ? Math.max(...progressData.map((d) => d.estimated1RM)) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Exercise Progress</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Track your strength gains
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsExerciseModalOpen(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            <span className="hidden sm:inline">Add Exercise</span>
          </button>
          <button
            onClick={() => {
              if (!selectedExercise) {
                alert('Please select an exercise first');
                return;
              }
              setLogFormData({
                date: format(new Date(), 'yyyy-MM-dd'),
                notes: '',
                sets: [{ id: uuidv4(), reps: 0, weight: 0, unit: settings.weightUnit, isWarmup: false }],
              });
              setIsLogModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Log Workout</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Category</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === cat.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Selector */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Select Exercise</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-64 overflow-auto">
          {filteredExercises.map((exercise) => (
            <div key={exercise.id} className="relative group">
              <button
                onClick={() => setSelectedExercise(exercise.id)}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                  selectedExercise === exercise.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {exercise.name}
              </button>
              {exercise.isCustom && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteExercise(exercise.id);
                  }}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Progress Section */}
      {selectedExercise ? (
        <>
          {/* Stats */}
          {selectedExerciseLogs.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="card">
                <p className="text-sm text-gray-500 dark:text-gray-400">Est. 1RM</p>
                <p className="text-xl font-bold">{latestPR} {settings.weightUnit}</p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-500 dark:text-gray-400">Workouts</p>
                <p className="text-xl font-bold">{selectedExerciseLogs.length}</p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-500 dark:text-gray-400">Last Workout</p>
                <p className="text-xl font-bold">
                  {selectedExerciseLogs.length > 0
                    ? format(parseISO(selectedExerciseLogs[selectedExerciseLogs.length - 1].date), 'MMM d')
                    : '-'}
                </p>
              </div>
            </div>
          )}

          {/* Progress Chart */}
          {progressData.length > 0 ? (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">{selectedExerciseName} - Estimated 1RM Progress</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} stroke="#9CA3AF" width={50} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#F9FAFB',
                      }}
                      formatter={(value) => [`${value} ${settings.weightUnit}`, 'Est. 1RM']}
                    />
                    <Line
                      type="monotone"
                      dataKey="estimated1RM"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ fill: '#10b981', strokeWidth: 0, r: 4 }}
                      activeDot={{ r: 6, fill: '#10b981' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="card">
              <EmptyState
                icon={<TrendingUp className="w-8 h-8" />}
                title={`No ${selectedExerciseName} logs yet`}
                description="Log your workouts to see your progress over time."
                action={
                  <button onClick={() => setIsLogModalOpen(true)} className="btn-primary">
                    Log Your First Workout
                  </button>
                }
              />
            </div>
          )}

          {/* Workout History */}
          {selectedExerciseLogs.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">{selectedExerciseName} History</h2>
              <div className="space-y-3 max-h-96 overflow-auto">
                {[...selectedExerciseLogs].reverse().map((log) => (
                  <div
                    key={log.id}
                    className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-medium">
                        {format(parseISO(log.date), 'EEEE, MMMM d, yyyy')}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditLogModal(log)}
                          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {log.sets.map((set, idx) => (
                        <div
                          key={set.id}
                          className={`px-3 py-2 rounded-lg text-sm ${
                            set.isWarmup
                              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200'
                              : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span className="font-medium">Set {idx + 1}</span>
                          {set.isWarmup && <span className="text-xs ml-1">(W)</span>}
                          <br />
                          <span>{set.weight} {set.unit} × {set.reps}</span>
                        </div>
                      ))}
                    </div>
                    {log.notes && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        {log.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="card">
          <EmptyState
            icon={<Dumbbell className="w-8 h-8" />}
            title="Select an exercise"
            description="Choose an exercise from above to view your progress and log workouts."
          />
        </div>
      )}

      {/* Log Workout Modal */}
      <Modal
        isOpen={isLogModalOpen}
        onClose={closeLogModal}
        title={editingLog ? 'Edit Workout' : `Log ${selectedExerciseName}`}
      >
        <form onSubmit={handleLogSubmit} className="space-y-4">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={logFormData.date}
              onChange={(e) => setLogFormData({ ...logFormData, date: e.target.value })}
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Sets</label>
              <button type="button" onClick={addSet} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                + Add Set
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-auto">
              {logFormData.sets.map((set, idx) => (
                <div key={set.id} className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="text-sm font-medium w-12">#{idx + 1}</span>
                  <input
                    type="number"
                    step="0.5"
                    className="input w-20"
                    placeholder="Weight"
                    value={set.weight || ''}
                    onChange={(e) => updateSet(idx, 'weight', parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-sm text-gray-500">{settings.weightUnit}</span>
                  <span className="text-gray-400">×</span>
                  <input
                    type="number"
                    className="input w-16"
                    placeholder="Reps"
                    value={set.reps || ''}
                    onChange={(e) => updateSet(idx, 'reps', parseInt(e.target.value) || 0)}
                  />
                  <label className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={set.isWarmup || false}
                      onChange={(e) => updateSet(idx, 'isWarmup', e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-gray-500">Warmup</span>
                  </label>
                  {logFormData.sets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSet(idx)}
                      className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Any notes about this workout..."
              value={logFormData.notes}
              onChange={(e) => setLogFormData({ ...logFormData, notes: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={closeLogModal} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              {editingLog ? 'Update' : 'Log Workout'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Exercise Modal */}
      <Modal
        isOpen={isExerciseModalOpen}
        onClose={() => setIsExerciseModalOpen(false)}
        title="Add Custom Exercise"
      >
        <form onSubmit={handleExerciseSubmit} className="space-y-4">
          <div>
            <label className="label">Exercise Name</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., Cable Flyes, Hip Thrust, etc."
              value={newExercise.name}
              onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select
              className="input"
              value={newExercise.category}
              onChange={(e) => setNewExercise({ ...newExercise, category: e.target.value as ExerciseCategory })}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsExerciseModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Add Exercise
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
