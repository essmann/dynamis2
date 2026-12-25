import { useState } from 'react';
import { useStore } from '../store';
import { format, parseISO } from 'date-fns';
import { Plus, ClipboardList, Trash2, Edit2, Play, Check, ChevronDown, ChevronRight } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import type { WorkoutProgram, WorkoutDay, ProgramExercise, ExerciseCategory } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function Programs() {
  const { programs, exercises, addProgram, updateProgram, deleteProgram, setActiveProgram } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<WorkoutProgram | null>(null);
  const [expandedProgram, setExpandedProgram] = useState<string | null>(null);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    days: WorkoutDay[];
  }>({
    name: '',
    description: '',
    days: [],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingProgram) {
      updateProgram(editingProgram.id, {
        name: formData.name,
        description: formData.description || undefined,
        days: formData.days,
      });
    } else {
      addProgram({
        name: formData.name,
        description: formData.description || undefined,
        days: formData.days,
        isActive: false,
      });
    }

    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProgram(null);
    setFormData({ name: '', description: '', days: [] });
  };

  const openEditModal = (program: WorkoutProgram) => {
    setEditingProgram(program);
    setFormData({
      name: program.name,
      description: program.description || '',
      days: program.days,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this program?')) {
      deleteProgram(id);
    }
  };

  const addDay = () => {
    setFormData({
      ...formData,
      days: [
        ...formData.days,
        { id: uuidv4(), name: `Day ${formData.days.length + 1}`, exercises: [] },
      ],
    });
  };

  const updateDay = (dayId: string, field: keyof WorkoutDay, value: string | ProgramExercise[]) => {
    setFormData({
      ...formData,
      days: formData.days.map((day) =>
        day.id === dayId ? { ...day, [field]: value } : day
      ),
    });
  };

  const removeDay = (dayId: string) => {
    setFormData({
      ...formData,
      days: formData.days.filter((day) => day.id !== dayId),
    });
  };

  const addExerciseToDay = (dayId: string) => {
    const day = formData.days.find((d) => d.id === dayId);
    if (!day) return;

    const newExercise: ProgramExercise = {
      exerciseId: exercises[0]?.id || '',
      targetSets: 3,
      targetReps: '8-12',
      restSeconds: 90,
    };

    updateDay(dayId, 'exercises', [...day.exercises, newExercise]);
  };

  const updateExerciseInDay = (
    dayId: string,
    exerciseIndex: number,
    field: keyof ProgramExercise,
    value: string | number
  ) => {
    const day = formData.days.find((d) => d.id === dayId);
    if (!day) return;

    const newExercises = [...day.exercises];
    newExercises[exerciseIndex] = { ...newExercises[exerciseIndex], [field]: value };
    updateDay(dayId, 'exercises', newExercises);
  };

  const removeExerciseFromDay = (dayId: string, exerciseIndex: number) => {
    const day = formData.days.find((d) => d.id === dayId);
    if (!day) return;

    updateDay(
      dayId,
      'exercises',
      day.exercises.filter((_, idx) => idx !== exerciseIndex)
    );
  };

  const getExerciseName = (id: string) => exercises.find((e) => e.id === id)?.name || 'Unknown';

  // Group exercises by category for the selector
  const exercisesByCategory = exercises.reduce((acc, ex) => {
    if (!acc[ex.category]) acc[ex.category] = [];
    acc[ex.category].push(ex);
    return acc;
  }, {} as Record<ExerciseCategory, typeof exercises>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Workout Programs</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Create and manage your workout routines
          </p>
        </div>
        <button
          onClick={() => {
            setFormData({ name: '', description: '', days: [] });
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Create Program</span>
        </button>
      </div>

      {/* Programs List */}
      {programs.length > 0 ? (
        <div className="space-y-4">
          {programs.map((program) => (
            <div key={program.id} className="card">
              <div
                className="flex items-start justify-between cursor-pointer"
                onClick={() => setExpandedProgram(expandedProgram === program.id ? null : program.id)}
              >
                <div className="flex items-start gap-3">
                  {expandedProgram === program.id ? (
                    <ChevronDown className="w-5 h-5 mt-1 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 mt-1 text-gray-400" />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{program.name}</h3>
                      {program.isActive && (
                        <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    {program.description && (
                      <p className="text-gray-500 dark:text-gray-400 mt-1">
                        {program.description}
                      </p>
                    )}
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      {program.days.length} workout days • Created {format(parseISO(program.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {!program.isActive ? (
                    <button
                      onClick={() => setActiveProgram(program.id)}
                      className="p-2 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 rounded-lg transition-colors"
                      title="Set as active"
                    >
                      <Play className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveProgram(null)}
                      className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg"
                      title="Currently active"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => openEditModal(program)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(program.id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Expanded Program Details */}
              {expandedProgram === program.id && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                  {program.days.map((day) => (
                    <div
                      key={day.id}
                      className="bg-gray-50 dark:bg-gray-700/50 rounded-lg overflow-hidden"
                    >
                      <div
                        className="flex items-center justify-between p-3 cursor-pointer"
                        onClick={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
                      >
                        <div className="flex items-center gap-2">
                          {expandedDay === day.id ? (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          )}
                          <span className="font-medium">{day.name}</span>
                          <span className="text-sm text-gray-500">
                            ({day.exercises.length} exercises)
                          </span>
                        </div>
                      </div>
                      {expandedDay === day.id && day.exercises.length > 0 && (
                        <div className="px-3 pb-3 space-y-2">
                          {day.exercises.map((ex, exIdx) => (
                            <div
                              key={exIdx}
                              className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg text-sm"
                            >
                              <span className="font-medium">{getExerciseName(ex.exerciseId)}</span>
                              <span className="text-gray-500">
                                {ex.targetSets} sets × {ex.targetReps} reps
                                {ex.restSeconds && ` • ${ex.restSeconds}s rest`}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {program.days.length === 0 && (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                      No workout days added yet. Edit this program to add days.
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            icon={<ClipboardList className="w-8 h-8" />}
            title="No workout programs yet"
            description="Create your first workout program to organize your training routine."
            action={
              <button onClick={() => setIsModalOpen(true)} className="btn-primary">
                Create Your First Program
              </button>
            }
          />
        </div>
      )}

      {/* Create/Edit Program Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingProgram ? 'Edit Program' : 'Create Program'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Program Name</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., Push Pull Legs, Full Body, etc."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Describe your program..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Workout Days */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Workout Days</label>
              <button
                type="button"
                onClick={addDay}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                + Add Day
              </button>
            </div>
            <div className="space-y-3 max-h-80 overflow-auto">
              {formData.days.map((day) => (
                <div
                  key={day.id}
                  className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      className="input flex-1"
                      placeholder="Day name (e.g., Push Day, Leg Day)"
                      value={day.name}
                      onChange={(e) => updateDay(day.id, 'name', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => removeDay(day.id)}
                      className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Exercises in this day */}
                  <div className="space-y-2">
                    {day.exercises.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="flex flex-wrap items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded-lg text-sm"
                      >
                        <select
                          className="input flex-1 min-w-[150px]"
                          value={ex.exerciseId}
                          onChange={(e) =>
                            updateExerciseInDay(day.id, exIdx, 'exerciseId', e.target.value)
                          }
                        >
                          {Object.entries(exercisesByCategory).map(([category, exs]) => (
                            <optgroup key={category} label={category.charAt(0).toUpperCase() + category.slice(1)}>
                              {exs.map((exercise) => (
                                <option key={exercise.id} value={exercise.id}>
                                  {exercise.name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <input
                          type="number"
                          className="input w-16"
                          placeholder="Sets"
                          value={ex.targetSets}
                          onChange={(e) =>
                            updateExerciseInDay(day.id, exIdx, 'targetSets', parseInt(e.target.value) || 0)
                          }
                        />
                        <span className="text-gray-500">×</span>
                        <input
                          type="text"
                          className="input w-20"
                          placeholder="Reps"
                          value={ex.targetReps}
                          onChange={(e) =>
                            updateExerciseInDay(day.id, exIdx, 'targetReps', e.target.value)
                          }
                        />
                        <button
                          type="button"
                          onClick={() => removeExerciseFromDay(day.id, exIdx)}
                          className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addExerciseToDay(day.id)}
                      className="w-full py-2 text-sm text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                    >
                      + Add Exercise
                    </button>
                  </div>
                </div>
              ))}
              {formData.days.length === 0 && (
                <p className="text-gray-500 dark:text-gray-400 text-center py-4 text-sm">
                  No workout days yet. Click "Add Day" to get started.
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              {editingProgram ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
