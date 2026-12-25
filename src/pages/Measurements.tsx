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
import { Plus, Ruler, Trash2, Edit2, PlusCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { toast } from '../hooks/useToast';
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
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; entry: MeasurementEntry | null }>({
    isOpen: false,
    entry: null,
  });
  const [deleteTypeConfirm, setDeleteTypeConfirm] = useState<{ isOpen: boolean; typeId: string | null }>({
    isOpen: false,
    typeId: null,
  });
  const deletedEntryRef = useRef<MeasurementEntry | null>(null);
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
      toast.success(`${selectedTypeName} measurement updated`);
    } else {
      addMeasurement({
        date: formData.date,
        typeId: selectedType,
        value: parseFloat(formData.value),
        unit: settings.measurementUnit,
        notes: formData.notes || undefined,
      });
      toast.success(`${selectedTypeName} measurement added`);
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
    toast.success(`"${newTypeName.trim()}" measurement type added`);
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

  const handleDeleteEntry = () => {
    if (deleteConfirm.entry) {
      deletedEntryRef.current = deleteConfirm.entry;
      deleteMeasurement(deleteConfirm.entry.id);
      toast.success('Measurement deleted', {
        label: 'Undo',
        onClick: () => {
          if (deletedEntryRef.current) {
            addMeasurement({
              date: deletedEntryRef.current.date,
              typeId: deletedEntryRef.current.typeId,
              value: deletedEntryRef.current.value,
              unit: deletedEntryRef.current.unit,
              notes: deletedEntryRef.current.notes,
            });
            toast.success('Measurement restored');
          }
        },
      });
    }
  };

  const handleDeleteType = () => {
    if (deleteTypeConfirm.typeId) {
      const type = measurementTypes.find((t) => t.id === deleteTypeConfirm.typeId);
      if (type) {
        deleteMeasurementType(deleteTypeConfirm.typeId);
        if (selectedType === deleteTypeConfirm.typeId) {
          setSelectedType(measurementTypes[0]?.id || '');
        }
        toast.success(`"${type.name}" deleted`);
      }
    }
  };

  // Calculate stats for selected type
  const latestValue = filteredEntries[filteredEntries.length - 1]?.value;
  const previousValue = filteredEntries[filteredEntries.length - 2]?.value;
  const change = latestValue && previousValue ? latestValue - previousValue : null;
  const firstValue = filteredEntries[0]?.value;
  const totalChange = latestValue && firstValue ? latestValue - firstValue : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Measurements</h1>
          <p className="text-surface-400 mt-1">Track your body measurements</p>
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
          <h2 className="text-lg font-semibold text-white">Measurement Type</h2>
          <button
            onClick={() => setIsTypeModalOpen(true)}
            className="text-primary-400 hover:text-primary-300 flex items-center gap-1 text-sm font-medium transition-colors"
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
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-150 ${
                  selectedType === type.id
                    ? 'bg-accent-500 text-white shadow-glow'
                    : 'bg-surface-800 border border-surface-700 hover:border-surface-600 text-surface-300 hover:text-white'
                }`}
              >
                {type.name}
              </button>
              {type.isCustom && (
                <button
                  onClick={() => setDeleteTypeConfirm({ isOpen: true, typeId: type.id })}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-red-400"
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
            <p className="stat-label">Current {selectedTypeName}</p>
            <p className="stat-value mt-1">
              {latestValue}
              <span className="text-lg text-surface-500 ml-1">{settings.measurementUnit}</span>
            </p>
            {change !== null && (
              <div className="flex items-center gap-1 mt-2">
                {change > 0 ? (
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                ) : change < 0 ? (
                  <TrendingDown className="w-4 h-4 text-primary-400" />
                ) : (
                  <Minus className="w-4 h-4 text-surface-500" />
                )}
                <span className={`text-sm ${change > 0 ? 'text-emerald-400' : change < 0 ? 'text-primary-400' : 'text-surface-500'}`}>
                  {change > 0 ? '+' : ''}{change.toFixed(1)}
                </span>
              </div>
            )}
          </div>
          <div className="card">
            <p className="stat-label">Total Change</p>
            <p className={`stat-value mt-1 ${totalChange && totalChange > 0 ? 'text-emerald-400' : totalChange && totalChange < 0 ? 'text-primary-400' : ''}`}>
              {totalChange !== null ? `${totalChange > 0 ? '+' : ''}${totalChange.toFixed(1)}` : '—'}
              <span className="text-lg text-surface-500 ml-1">{totalChange !== null ? settings.measurementUnit : ''}</span>
            </p>
          </div>
          <div className="card col-span-2 md:col-span-1">
            <p className="stat-label">Total Entries</p>
            <p className="stat-value mt-1">{filteredEntries.length}</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 1 ? (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">{selectedTypeName} Progress</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="measurementGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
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
                  formatter={(value) => [`${value} ${settings.measurementUnit}`, selectedTypeName]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#f97316"
                  strokeWidth={2}
                  fill="url(#measurementGradient)"
                  dot={{ fill: '#f97316', strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, fill: '#f97316' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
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
      ) : (
        <div className="card">
          <div className="text-center py-8">
            <p className="text-surface-400">Add one more entry to see your progress chart</p>
          </div>
        </div>
      )}

      {/* Entry List */}
      {filteredEntries.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">{selectedTypeName} History</h2>
          <div className="space-y-2 max-h-96 overflow-auto">
            {[...filteredEntries].reverse().map((entry, index) => {
              const prevEntry = filteredEntries[filteredEntries.length - 1 - index - 1];
              const entryChange = prevEntry ? entry.value - prevEntry.value : null;
              
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 bg-surface-800 border border-surface-700 rounded-xl hover:border-surface-600 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-accent-500/20 flex items-center justify-center">
                      <Ruler className="w-5 h-5 text-accent-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white">{entry.value} {entry.unit}</p>
                        {entryChange !== null && (
                          <span className={`text-xs ${entryChange > 0 ? 'text-emerald-400' : entryChange < 0 ? 'text-primary-400' : 'text-surface-500'}`}>
                            {entryChange > 0 ? '+' : ''}{entryChange.toFixed(1)}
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
            <button type="button" onClick={() => setIsEntryModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              {editingEntry ? 'Update' : 'Add Entry'}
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
              autoFocus
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsTypeModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Add Type
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Entry Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, entry: null })}
        onConfirm={handleDeleteEntry}
        title="Delete measurement?"
        message={deleteConfirm.entry 
          ? `This will delete your ${deleteConfirm.entry.value} ${deleteConfirm.entry.unit} ${selectedTypeName} entry from ${format(parseISO(deleteConfirm.entry.date), 'MMM d, yyyy')}.`
          : ''
        }
        confirmLabel="Delete"
        variant="danger"
      />

      {/* Delete Type Confirmation */}
      <ConfirmDialog
        isOpen={deleteTypeConfirm.isOpen}
        onClose={() => setDeleteTypeConfirm({ isOpen: false, typeId: null })}
        onConfirm={handleDeleteType}
        title="Delete measurement type?"
        message={`This will delete "${measurementTypes.find(t => t.id === deleteTypeConfirm.typeId)?.name}" and all its entries. This cannot be undone.`}
        confirmLabel="Delete All"
        variant="danger"
      />
    </div>
  );
}
