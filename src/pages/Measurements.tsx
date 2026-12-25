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
import { Plus, Ruler, Trash2, Edit2, PlusCircle } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import type { MeasurementEntry } from '../types';

export function Measurements() {
  const {
    measurementTypes,
    measurementEntries,
    addMeasurementType,
    deleteMeasurementType,
    addMeasurement,
    updateMeasurement,
    deleteMeasurement,
    settings,
  } = useStore();

  const [selectedType, setSelectedType] = useState<string>(measurementTypes[0]?.id || '');
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MeasurementEntry | null>(null);
  const [newTypeName, setNewTypeName] = useState('');
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    value: '',
    notes: '',
  });

  const selectedTypeName = measurementTypes.find((t) => t.id === selectedType)?.name || '';
  const filteredEntries = measurementEntries.filter((e) => e.typeId === selectedType);

  const chartData = filteredEntries.map((e) => ({
    date: format(parseISO(e.date), 'MMM d'),
    value: e.value,
  }));

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.value || !selectedType) return;

    if (editingEntry) {
      updateMeasurement(editingEntry.id, {
        date: formData.date,
        value: parseFloat(formData.value),
        notes: formData.notes || undefined,
      });
    } else {
      addMeasurement({
        date: formData.date,
        typeId: selectedType,
        value: parseFloat(formData.value),
        unit: settings.measurementUnit,
        notes: formData.notes || undefined,
      });
    }

    setIsEntryModalOpen(false);
    setEditingEntry(null);
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      value: '',
      notes: '',
    });
  };

  const handleTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;

    addMeasurementType(newTypeName.trim());
    setNewTypeName('');
    setIsTypeModalOpen(false);
  };

  const openEditModal = (entry: MeasurementEntry) => {
    setEditingEntry(entry);
    setFormData({
      date: entry.date,
      value: entry.value.toString(),
      notes: entry.notes || '',
    });
    setIsEntryModalOpen(true);
  };

  const handleDeleteEntry = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteMeasurement(id);
    }
  };

  const handleDeleteType = (id: string) => {
    const type = measurementTypes.find((t) => t.id === id);
    if (!type?.isCustom) {
      alert('Cannot delete built-in measurement types.');
      return;
    }
    if (confirm(`Delete "${type.name}" and all its entries?`)) {
      deleteMeasurementType(id);
      if (selectedType === id) {
        setSelectedType(measurementTypes[0]?.id || '');
      }
    }
  };

  // Calculate stats for selected type
  const latestValue = filteredEntries[filteredEntries.length - 1]?.value;
  const firstValue = filteredEntries[0]?.value;
  const totalChange = latestValue && firstValue ? latestValue - firstValue : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Body Measurements</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Track your muscle measurements
          </p>
        </div>
        <button
          onClick={() => {
            setEditingEntry(null);
            setFormData({
              date: format(new Date(), 'yyyy-MM-dd'),
              value: '',
              notes: '',
            });
            setIsEntryModalOpen(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Add Entry</span>
        </button>
      </div>

      {/* Measurement Type Selector */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Measurement Type</h2>
          <button
            onClick={() => setIsTypeModalOpen(true)}
            className="text-primary-600 hover:text-primary-700 flex items-center gap-1 text-sm font-medium"
          >
            <PlusCircle className="w-4 h-4" />
            Add Custom
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {measurementTypes.map((type) => (
            <div key={type.id} className="relative group">
              <button
                onClick={() => setSelectedType(type.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedType === type.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {type.name}
              </button>
              {type.isCustom && (
                <button
                  onClick={() => handleDeleteType(type.id)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      {filteredEntries.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Current {selectedTypeName}</p>
            <p className="text-xl font-bold">{latestValue} {settings.measurementUnit}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Change</p>
            <p className={`text-xl font-bold ${totalChange && totalChange > 0 ? 'text-green-500' : totalChange && totalChange < 0 ? 'text-red-500' : ''}`}>
              {totalChange !== null ? `${totalChange > 0 ? '+' : ''}${totalChange.toFixed(1)} ${settings.measurementUnit}` : '-'}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Entries</p>
            <p className="text-xl font-bold">{filteredEntries.length}</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 ? (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">{selectedTypeName} Progress</h2>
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
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F9FAFB',
                  }}
                  formatter={(value) => [`${value} ${settings.measurementUnit}`, selectedTypeName]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#d946ef"
                  strokeWidth={2}
                  dot={{ fill: '#d946ef', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#d946ef' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="card">
          <EmptyState
            icon={<Ruler className="w-8 h-8" />}
            title={`No ${selectedTypeName.toLowerCase()} measurements yet`}
            description="Start tracking your measurements to see your progress over time."
            action={
              <button onClick={() => setIsEntryModalOpen(true)} className="btn-primary">
                Add Your First Entry
              </button>
            }
          />
        </div>
      )}

      {/* Entry List */}
      {filteredEntries.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">{selectedTypeName} History</h2>
          <div className="space-y-2 max-h-96 overflow-auto">
            {[...filteredEntries].reverse().map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div>
                  <p className="font-medium">{entry.value} {entry.unit}</p>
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
                    onClick={() => handleDeleteEntry(entry.id)}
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

      {/* Entry Modal */}
      <Modal
        isOpen={isEntryModalOpen}
        onClose={() => {
          setIsEntryModalOpen(false);
          setEditingEntry(null);
        }}
        title={editingEntry ? 'Edit Measurement' : 'Add Measurement'}
      >
        <form onSubmit={handleEntrySubmit} className="space-y-4">
          <div>
            <label className="label">Measurement Type</label>
            <select
              className="input"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              disabled={!!editingEntry}
            >
              {measurementTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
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
            <label className="label">Value ({settings.measurementUnit})</label>
            <input
              type="number"
              step="0.1"
              className="input"
              placeholder={`Enter measurement in ${settings.measurementUnit}`}
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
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
            <button type="button" onClick={() => setIsEntryModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              {editingEntry ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Type Modal */}
      <Modal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        title="Add Custom Measurement"
      >
        <form onSubmit={handleTypeSubmit} className="space-y-4">
          <div>
            <label className="label">Measurement Name</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., Upper Arm, Thigh, etc."
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsTypeModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Add
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
