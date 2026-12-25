import { useState, useRef } from 'react';
import { useStore } from '../store';
import { format, parseISO } from 'date-fns';
import { Plus, ClipboardList, Trash2, Edit2, Play, Check, ChevronDown, ChevronRight, Target } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { toast } from '../hooks/useToast';
import type { WorkoutProgram, WorkoutDay, ProgramExercise, ExerciseCategory } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function Programs() {
  const { programs, exercises, addProgram, updateProgram, deleteProgram, setActiveProgram } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<WorkoutProgram | null>(null);
  const [expandedProgram, setExpandedProgram] = useState<string | null>(null);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; program: WorkoutProgram | null }>({
    isOpen: false,
    program: null,
  });
  const deletedProgramRef = useRef<WorkoutProgram | null>(null);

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
      toast.success('Program updated');
    } else {
      addProgram({
        name: formData.name,
        description: formData.description || undefined,
        days: formData.days,
        isActive: false,
      });
      toast.success('Program created');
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

  const handleDelete = () => {
    if (deleteConfirm.program) {
      deletedProgramRef.current = deleteConfirm.program;
      deleteProgram(deleteConfirm.program.id);
      toast.success('Program deleted', {
        label: 'Undo',
        onClick: () => {
          if (deletedProgramRef.current) {
            addProgram({
              name: deletedProgramRef.current.name,
              description: deletedProgramRef.current.description,
              days: deletedProgramRef.current.days,
              isActive: false,
            });
            toast.success('Program restored');
          }
        },
      });
    }
  };

  const handleSetActive = (programId: string | null) => {
    setActiveProgram(programId);
    if (programId) {
      const program = programs.find(p => p.id === programId);
      toast.success(`"${program?.name}" is now active`);
    } else {
      toast.info('Program deactivated');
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
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Programs</h1>
          <p className="text-surface-400 mt-1">Create and manage your workout routines</p>
        </div>
        <button
          onClick={() => {
            setFormData({ name: '', description: '', days: [] });
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Create</span>
        </button>
      </div>

      {/* Programs List */}
      {programs.length > 0 ? (
        <div className="space-y-4">
          {programs.map((program) => (
            <div
              key={program.id}
              className={`card transition-all duration-150 ${
                program.isActive ? 'border-emerald-500/50 bg-emerald-500/5' : ''
              }`}
            >
              <div
                className="flex items-start justify-between cursor-pointer"
                onClick={() => setExpandedProgram(expandedProgram === program.id ? null : program.id)}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    program.isActive ? 'bg-emerald-500/20' : 'bg-surface-800'
                  }`}>
                    {expandedProgram === program.id ? (
                      <ChevronDown className={`w-5 h-5 ${program.isActive ? 'text-emerald-400' : 'text-surface-400'}`} />
                    ) : (
                      <Target className={`w-5 h-5 ${program.isActive ? 'text-emerald-400' : 'text-surface-400'}`} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg text-white">{program.name}</h3>
                      {program.isActive && (
                        <span className="badge badge-success">Active</span>
                      )}
                    </div>
                    {program.description && (
                      <p className="text-surface-400 mt-1">{program.description}</p>
                    )}
                    <p className="text-sm text-surface-500 mt-1">
                      {program.days.length} workout days • Created {format(parseISO(program.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  {!program.isActive ? (
                    <button
                      onClick={() => handleSetActive(program.id)}
                      className="btn-ghost p-2 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                      title="Set as active"
                    >
                      <Play className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSetActive(null)}
                      className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg"
                      title="Currently active"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => openEditModal(program)}
                    className="btn-ghost p-2"
                    title="Edit program"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirm({ isOpen: true, program })}
                    className="btn-ghost p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    title="Delete program"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Expanded Program Details */}
              {expandedProgram === program.id && (
                <div className="mt-4 pt-4 border-t border-surface-800 space-y-3">
                  {program.days.map((day) => (
                    <div
                      key={day.id}
                      className="bg-surface-800 border border-surface-700 rounded-xl overflow-hidden"
                    >
                      <div
                        className="flex items-center justify-between p-3 cursor-pointer hover:bg-surface-750 transition-colors"
                        onClick={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
                      >
                        <div className="flex items-center gap-2">
                          {expandedDay === day.id ? (
                            <ChevronDown className="w-4 h-4 text-surface-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-surface-400" />
                          )}
                          <span className="font-medium text-white">{day.name}</span>
                          <span className="text-sm text-surface-500">
                            ({day.exercises.length} exercises)
                          </span>
                        </div>
                      </div>
                      {expandedDay === day.id && day.exercises.length > 0 && (
                        <div className="px-3 pb-3 space-y-2">
                          {day.exercises.map((ex, exIdx) => (
                            <div
                              key={exIdx}
                              className="flex items-center justify-between p-3 bg-surface-900 border border-surface-700 rounded-lg text-sm"
                            >
                              <span className="font-medium text-surface-200">{getExerciseName(ex.exerciseId)}</span>
                              <span className="text-surface-500">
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
                    <p className="text-surface-500 text-center py-4">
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
              autoFocus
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
                className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
              >
                + Add Day
              </button>
            </div>
            <div className="space-y-3 max-h-80 overflow-auto">
              {formData.days.map((day) => (
                <div
                  key={day.id}
                  className="p-3 bg-surface-800 border border-surface-700 rounded-xl space-y-3"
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
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Exercises in this day */}
                  <div className="space-y-2">
                    {day.exercises.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="flex flex-wrap items-center gap-2 p-2 bg-surface-900 border border-surface-700 rounded-lg text-sm"
                      >
                        <select
                          className="input flex-1 min-w-[150px] py-1.5"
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
                          className="input w-16 py-1.5"
                          placeholder="Sets"
                          value={ex.targetSets}
                          onChange={(e) =>
                            updateExerciseInDay(day.id, exIdx, 'targetSets', parseInt(e.target.value) || 0)
                          }
                        />
                        <span className="text-surface-500">×</span>
                        <input
                          type="text"
                          className="input w-20 py-1.5"
                          placeholder="Reps"
                          value={ex.targetReps}
                          onChange={(e) =>
                            updateExerciseInDay(day.id, exIdx, 'targetReps', e.target.value)
                          }
                        />
                        <button
                          type="button"
                          onClick={() => removeExerciseFromDay(day.id, exIdx)}
                          className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addExerciseToDay(day.id)}
                      className="w-full py-2 text-sm text-primary-400 hover:bg-primary-500/10 rounded-lg transition-colors"
                    >
                      + Add Exercise
                    </button>
                  </div>
                </div>
              ))}
              {formData.days.length === 0 && (
                <p className="text-surface-500 text-center py-4 text-sm">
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
              {editingProgram ? 'Update' : 'Create Program'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, program: null })}
        onConfirm={handleDelete}
        title="Delete program?"
        message={deleteConfirm.program 
          ? `This will delete "${deleteConfirm.program.name}" and all its workout days.`
          : ''
        }
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
