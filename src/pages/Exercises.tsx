import { useState, useMemo, useRef } from 'react';
import { useStore } from '../store';
import { format, parseISO } from 'date-fns';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Plus, Dumbbell, Trash2, Edit2, PlusCircle, TrendingUp, Trophy, Calendar, Flame } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { toast } from '../hooks/useToast';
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
  const [deleteLogConfirm, setDeleteLogConfirm] = useState<{ isOpen: boolean; log: ExerciseLog | null }>({
    isOpen: false,
    log: null,
  });
  const [deleteExerciseConfirm, setDeleteExerciseConfirm] = useState<{ isOpen: boolean; exerciseId: string | null }>({
    isOpen: false,
    exerciseId: null,
  });
  const deletedLogRef = useRef<ExerciseLog | null>(null);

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
      toast.success('Workout updated');
    } else {
      addExerciseLog({
        exerciseId: selectedExercise,
        date: logFormData.date,
        sets: validSets,
        notes: logFormData.notes || undefined,
      });
      toast.success('Workout logged');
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
    toast.success(`"${newExercise.name.trim()}" added`);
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

  const handleDeleteLog = () => {
    if (deleteLogConfirm.log) {
      deletedLogRef.current = deleteLogConfirm.log;
      deleteExerciseLog(deleteLogConfirm.log.id);
      toast.success('Workout deleted', {
        label: 'Undo',
        onClick: () => {
          if (deletedLogRef.current) {
            addExerciseLog({
              exerciseId: deletedLogRef.current.exerciseId,
              date: deletedLogRef.current.date,
              sets: deletedLogRef.current.sets,
              notes: deletedLogRef.current.notes,
            });
            toast.success('Workout restored');
          }
        },
      });
    }
  };

  const handleDeleteExercise = () => {
    if (deleteExerciseConfirm.exerciseId) {
      const exercise = exercises.find((e) => e.id === deleteExerciseConfirm.exerciseId);
      if (exercise) {
        deleteExercise(deleteExerciseConfirm.exerciseId);
        if (selectedExercise === deleteExerciseConfirm.exerciseId) {
          setSelectedExercise('');
        }
        toast.success(`"${exercise.name}" deleted`);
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
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Training</h1>
          <p className="text-surface-400 mt-1">Track your strength gains</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsExerciseModalOpen(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            <span className="hidden sm:inline">Exercise</span>
          </button>
          <button
            onClick={() => {
              if (!selectedExercise) {
                toast.info('Select an exercise first');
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
            <span className="hidden sm:inline">Log</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4">Category</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-150 ${
              selectedCategory === 'all'
                ? 'bg-primary-500 text-white shadow-glow'
                : 'bg-surface-800 border border-surface-700 hover:border-surface-600 text-surface-300 hover:text-white'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-150 ${
                selectedCategory === cat.value
                  ? 'bg-primary-500 text-white shadow-glow'
                  : 'bg-surface-800 border border-surface-700 hover:border-surface-600 text-surface-300 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Selector */}
      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4">Select Exercise</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-64 overflow-auto">
          {filteredExercises.map((exercise) => (
            <div key={exercise.id} className="relative group">
              <button
                onClick={() => setSelectedExercise(exercise.id)}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                  selectedExercise === exercise.id
                    ? 'bg-emerald-500 text-white'
                    : 'bg-surface-800 border border-surface-700 hover:border-surface-600 text-surface-300 hover:text-white'
                }`}
              >
                {exercise.name}
              </button>
              {exercise.isCustom && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteExerciseConfirm({ isOpen: true, exerciseId: exercise.id });
                  }}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-red-400"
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
            <div className="grid grid-cols-3 gap-4">
              <div className="card">
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <p className="stat-label">Est. 1RM</p>
                </div>
                <p className="stat-value">
                  {latestPR}
                  <span className="text-lg text-surface-500 ml-1">{settings.weightUnit}</span>
                </p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-1">
                  <Flame className="w-4 h-4 text-primary-400" />
                  <p className="stat-label">Workouts</p>
                </div>
                <p className="stat-value">{selectedExerciseLogs.length}</p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-accent-400" />
                  <p className="stat-label">Last</p>
                </div>
                <p className="stat-value text-xl">
                  {selectedExerciseLogs.length > 0
                    ? format(parseISO(selectedExerciseLogs[selectedExerciseLogs.length - 1].date), 'MMM d')
                    : '—'}
                </p>
              </div>
            </div>
          )}

          {/* Progress Chart */}
          {progressData.length > 1 ? (
            <div className="card">
              <h2 className="text-lg font-semibold text-white mb-4">
                {selectedExerciseName} - Estimated 1RM
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={progressData}>
                    <defs>
                      <linearGradient id="exerciseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12, fill: '#71717a' }}
                      axisLine={{ stroke: '#27272a' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      tick={{ fontSize: 12, fill: '#71717a' }}
                      axisLine={false}
                      tickLine={false}
                      width={45}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1f1f23',
                        border: '1px solid #3f3f46',
                        borderRadius: '8px',
                        boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)',
                      }}
                      itemStyle={{ color: '#f4f4f5' }}
                      labelStyle={{ color: '#a1a1aa', marginBottom: '4px' }}
                      formatter={(value) => [`${value} ${settings.weightUnit}`, 'Est. 1RM']}
                    />
                    <Area
                      type="monotone"
                      dataKey="estimated1RM"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#exerciseGradient)"
                      dot={{ fill: '#10b981', strokeWidth: 0, r: 3 }}
                      activeDot={{ r: 5, fill: '#10b981' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : progressData.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={<TrendingUp className="w-8 h-8" />}
                title={`No ${selectedExerciseName} logs yet`}
                description="Log your workouts to track your progress."
                action={
                  <button onClick={() => setIsLogModalOpen(true)} className="btn-primary">
                    Log Your First Workout
                  </button>
                }
              />
            </div>
          ) : (
            <div className="card">
              <div className="text-center py-8">
                <p className="text-surface-400">Log one more workout to see your progress chart</p>
              </div>
            </div>
          )}

          {/* Workout History */}
          {selectedExerciseLogs.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold text-white mb-4">{selectedExerciseName} History</h2>
              <div className="space-y-3 max-h-96 overflow-auto">
                {[...selectedExerciseLogs].reverse().map((log) => (
                  <div
                    key={log.id}
                    className="p-4 bg-surface-800 border border-surface-700 rounded-xl hover:border-surface-600 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                          <Dumbbell className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-white">
                            {format(parseISO(log.date), 'EEEE, MMM d')}
                          </p>
                          <p className="text-sm text-surface-500">
                            {log.sets.filter(s => !s.isWarmup).length} working sets
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditLogModal(log)}
                          className="btn-ghost p-2"
                          aria-label="Edit workout"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteLogConfirm({ isOpen: true, log })}
                          className="btn-ghost p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          aria-label="Delete workout"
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
                              ? 'bg-amber-500/20 border border-amber-500/30 text-amber-200'
                              : 'bg-surface-700 border border-surface-600 text-surface-200'
                          }`}
                        >
                          <span className="font-medium">Set {idx + 1}</span>
                          {set.isWarmup && <span className="text-xs ml-1 text-amber-400">(W)</span>}
                          <br />
                          <span className="text-white font-semibold">{set.weight}</span>
                          <span className="text-surface-400"> {set.unit} × </span>
                          <span className="text-white font-semibold">{set.reps}</span>
                        </div>
                      ))}
                    </div>
                    {log.notes && (
                      <p className="text-sm text-surface-500 mt-3">{log.notes}</p>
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
              <button
                type="button"
                onClick={addSet}
                className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
              >
                + Add Set
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-auto">
              {logFormData.sets.map((set, idx) => (
                <div key={set.id} className="flex items-center gap-2 p-3 bg-surface-800 border border-surface-700 rounded-lg">
                  <span className="text-sm font-medium text-surface-400 w-8">#{idx + 1}</span>
                  <input
                    type="number"
                    step="0.5"
                    className="input w-20 py-1.5"
                    placeholder="Wt"
                    value={set.weight || ''}
                    onChange={(e) => updateSet(idx, 'weight', parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-sm text-surface-500">{settings.weightUnit}</span>
                  <span className="text-surface-600">×</span>
                  <input
                    type="number"
                    className="input w-16 py-1.5"
                    placeholder="Reps"
                    value={set.reps || ''}
                    onChange={(e) => updateSet(idx, 'reps', parseInt(e.target.value) || 0)}
                  />
                  <label className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={set.isWarmup || false}
                      onChange={(e) => updateSet(idx, 'isWarmup', e.target.checked)}
                      className="rounded border-surface-600 bg-surface-700 text-primary-500 focus:ring-primary-500"
                    />
                    <span className="text-surface-400 text-xs">W</span>
                  </label>
                  {logFormData.sets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSet(idx)}
                      className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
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
              autoFocus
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

      {/* Delete Log Confirmation */}
      <ConfirmDialog
        isOpen={deleteLogConfirm.isOpen}
        onClose={() => setDeleteLogConfirm({ isOpen: false, log: null })}
        onConfirm={handleDeleteLog}
        title="Delete workout?"
        message={deleteLogConfirm.log 
          ? `This will delete your ${selectedExerciseName} workout from ${format(parseISO(deleteLogConfirm.log.date), 'MMM d, yyyy')}.`
          : ''
        }
        confirmLabel="Delete"
        variant="danger"
      />

      {/* Delete Exercise Confirmation */}
      <ConfirmDialog
        isOpen={deleteExerciseConfirm.isOpen}
        onClose={() => setDeleteExerciseConfirm({ isOpen: false, exerciseId: null })}
        onConfirm={handleDeleteExercise}
        title="Delete exercise?"
        message={`This will delete "${exercises.find(e => e.id === deleteExerciseConfirm.exerciseId)?.name}" and all its workout logs. This cannot be undone.`}
        confirmLabel="Delete All"
        variant="danger"
      />
    </div>
  );
}
