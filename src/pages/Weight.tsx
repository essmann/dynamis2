import { useState } from 'react';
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
import { Plus, Scale, Trash2, Edit2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import type { BodyWeightEntry } from '../types';

export function Weight() {
  const { bodyWeightEntries, addBodyWeight, updateBodyWeight, deleteBodyWeight, settings } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<BodyWeightEntry | null>(null);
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
    } else {
      addBodyWeight({
        date: formData.date,
        weight: parseFloat(formData.weight),
        unit: settings.weightUnit,
        notes: formData.notes || undefined,
      });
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

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteBodyWeight(id);
    }
  };

  // Calculate stats
  const latestWeight = bodyWeightEntries[bodyWeightEntries.length - 1]?.weight;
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
          <h1 className="text-2xl md:text-3xl font-bold">Body Weight</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Track your weight over time
          </p>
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
            <p className="text-sm text-gray-500 dark:text-gray-400">Current</p>
            <p className="text-xl font-bold">{latestWeight} {settings.weightUnit}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Change</p>
            <p className={`text-xl font-bold ${totalChange && totalChange > 0 ? 'text-green-500' : totalChange && totalChange < 0 ? 'text-red-500' : ''}`}>
              {totalChange !== null ? `${totalChange > 0 ? '+' : ''}${totalChange.toFixed(1)} ${settings.weightUnit}` : '-'}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Lowest</p>
            <p className="text-xl font-bold">{lowestWeight} {settings.weightUnit}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Highest</p>
            <p className="text-xl font-bold">{highestWeight} {settings.weightUnit}</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 ? (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Weight Progress</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  stroke="#9CA3AF"
                />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 12 }}
                  stroke="#9CA3AF"
                  width={50}
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F9FAFB',
                  }}
                  formatter={(value) => [`${value} ${settings.weightUnit}`, 'Weight']}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={{ fill: '#0ea5e9', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#0ea5e9' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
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
      )}

      {/* Entry List */}
      {bodyWeightEntries.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">History</h2>
          <div className="space-y-2 max-h-96 overflow-auto">
            {[...bodyWeightEntries].reverse().map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div>
                  <p className="font-medium">{entry.weight} {entry.unit}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {format(parseISO(entry.date), 'EEEE, MMMM d, yyyy')}
                  </p>
                  {entry.notes && (
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      {entry.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(entry)}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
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
              {editingEntry ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
