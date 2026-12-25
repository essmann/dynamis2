import { useState, useRef } from 'react';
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
import { Plus, Scale, Trash2, Edit2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { toast } from '../hooks/useToast';
import type { BodyWeightEntry } from '../types';

export function Weight() {
  const { bodyWeightEntries, addBodyWeight, updateBodyWeight, deleteBodyWeight, settings } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<BodyWeightEntry | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; entry: BodyWeightEntry | null }>({
    isOpen: false,
    entry: null,
  });
  const deletedEntryRef = useRef<BodyWeightEntry | null>(null);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    weight: '',
    notes: '',
  });

  const chartData = bodyWeightEntries.map((e) => ({
    date: format(parseISO(e.date), 'MMM d'),
    fullDate: e.date,
    weight: e.weight,
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.weight) return;

    if (editingEntry) {
      updateBodyWeight(editingEntry.id, {
        date: formData.date,
        weight: parseFloat(formData.weight),
        notes: formData.notes || undefined,
      });
      toast.success('Weight entry updated');
    } else {
      addBodyWeight({
        date: formData.date,
        weight: parseFloat(formData.weight),
        unit: settings.weightUnit,
        notes: formData.notes || undefined,
      });
      toast.success('Weight entry added');
    }

    setIsModalOpen(false);
    setEditingEntry(null);
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      weight: '',
      notes: '',
    });
  };

  const openEditModal = (entry: BodyWeightEntry) => {
    setEditingEntry(entry);
    setFormData({
      date: entry.date,
      weight: entry.weight.toString(),
      notes: entry.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = () => {
    if (deleteConfirm.entry) {
      deletedEntryRef.current = deleteConfirm.entry;
      deleteBodyWeight(deleteConfirm.entry.id);
      toast.success('Entry deleted', {
        label: 'Undo',
        onClick: () => {
          if (deletedEntryRef.current) {
            addBodyWeight({
              date: deletedEntryRef.current.date,
              weight: deletedEntryRef.current.weight,
              unit: deletedEntryRef.current.unit,
              notes: deletedEntryRef.current.notes,
            });
            toast.success('Entry restored');
          }
        },
      });
    }
  };

  // Calculate stats
  const latestWeight = bodyWeightEntries[bodyWeightEntries.length - 1]?.weight;
  const previousWeight = bodyWeightEntries[bodyWeightEntries.length - 2]?.weight;
  const weightChange = latestWeight && previousWeight ? latestWeight - previousWeight : null;
  const firstWeight = bodyWeightEntries[0]?.weight;
  const totalChange = latestWeight && firstWeight ? latestWeight - firstWeight : null;
  const lowestWeight = bodyWeightEntries.length > 0 
    ? Math.min(...bodyWeightEntries.map(e => e.weight)) 
    : null;
  const highestWeight = bodyWeightEntries.length > 0 
    ? Math.max(...bodyWeightEntries.map(e => e.weight)) 
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Body Weight</h1>
          <p className="text-surface-400 mt-1">Track your weight over time</p>
        </div>
        <button
          onClick={() => {
            setEditingEntry(null);
            setFormData({
              date: format(new Date(), 'yyyy-MM-dd'),
              weight: '',
              notes: '',
            });
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Add Entry</span>
        </button>
      </div>

      {/* Stats */}
      {bodyWeightEntries.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card">
            <p className="stat-label">Current</p>
            <p className="stat-value mt-1">
              {latestWeight}
              <span className="text-lg text-surface-500 ml-1">{settings.weightUnit}</span>
            </p>
            {weightChange !== null && (
              <div className="flex items-center gap-1 mt-2">
                {weightChange > 0 ? (
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                ) : weightChange < 0 ? (
                  <TrendingDown className="w-4 h-4 text-primary-400" />
                ) : (
                  <Minus className="w-4 h-4 text-surface-500" />
                )}
                <span className={`text-sm ${weightChange > 0 ? 'text-emerald-400' : weightChange < 0 ? 'text-primary-400' : 'text-surface-500'}`}>
                  {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)}
                </span>
              </div>
            )}
          </div>
          <div className="card">
            <p className="stat-label">Total Change</p>
            <p className={`stat-value mt-1 ${totalChange && totalChange > 0 ? 'text-emerald-400' : totalChange && totalChange < 0 ? 'text-primary-400' : ''}`}>
              {totalChange !== null ? `${totalChange > 0 ? '+' : ''}${totalChange.toFixed(1)}` : '—'}
              <span className="text-lg text-surface-500 ml-1">{totalChange !== null ? settings.weightUnit : ''}</span>
            </p>
          </div>
          <div className="card">
            <p className="stat-label">Lowest</p>
            <p className="stat-value mt-1">
              {lowestWeight}
              <span className="text-lg text-surface-500 ml-1">{settings.weightUnit}</span>
            </p>
          </div>
          <div className="card">
            <p className="stat-label">Highest</p>
            <p className="stat-value mt-1">
              {highestWeight}
              <span className="text-lg text-surface-500 ml-1">{settings.weightUnit}</span>
            </p>
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 1 ? (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">Weight Progress</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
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
                  formatter={(value) => [`${value} ${settings.weightUnit}`, 'Weight']}
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fill="url(#weightGradient)"
                  dot={{ fill: '#f43f5e', strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, fill: '#f43f5e' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : bodyWeightEntries.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Scale className="w-8 h-8" />}
            title="No weight entries yet"
            description="Start tracking your body weight to see your progress over time."
            action={
              <button onClick={() => setIsModalOpen(true)} className="btn-primary">
                Add Your First Entry
              </button>
            }
          />
        </div>
      ) : (
        <div className="card">
          <div className="text-center py-8">
            <p className="text-surface-400">Add one more entry to see your progress chart</p>
          </div>
        </div>
      )}

      {/* Entry List */}
      {bodyWeightEntries.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">History</h2>
          <div className="space-y-2 max-h-96 overflow-auto">
            {[...bodyWeightEntries].reverse().map((entry, index) => {
              const prevEntry = bodyWeightEntries[bodyWeightEntries.length - 1 - index - 1];
              const change = prevEntry ? entry.weight - prevEntry.weight : null;
              
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 bg-surface-800 border border-surface-700 rounded-xl hover:border-surface-600 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
                      <Scale className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white">{entry.weight} {entry.unit}</p>
                        {change !== null && (
                          <span className={`text-xs ${change > 0 ? 'text-emerald-400' : change < 0 ? 'text-primary-400' : 'text-surface-500'}`}>
                            {change > 0 ? '+' : ''}{change.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-surface-500">
                        {format(parseISO(entry.date), 'EEEE, MMM d, yyyy')}
                      </p>
                      {entry.notes && (
                        <p className="text-sm text-surface-600 mt-1">{entry.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(entry)}
                      className="btn-ghost p-2"
                      aria-label="Edit entry"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm({ isOpen: true, entry })}
                      className="btn-ghost p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingEntry(null);
        }}
        title={editingEntry ? 'Edit Weight Entry' : 'Add Weight Entry'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Weight ({settings.weightUnit})</label>
            <input
              type="number"
              step="0.1"
              className="input"
              placeholder={`Enter weight in ${settings.weightUnit}`}
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              required
              autoFocus
            />
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Any notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              {editingEntry ? 'Update' : 'Add Entry'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, entry: null })}
        onConfirm={handleDelete}
        title="Delete weight entry?"
        message={deleteConfirm.entry 
          ? `This will delete your ${deleteConfirm.entry.weight} ${deleteConfirm.entry.unit} entry from ${format(parseISO(deleteConfirm.entry.date), 'MMM d, yyyy')}.`
          : ''
        }
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
