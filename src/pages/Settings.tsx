import { useState } from 'react';
import { useStore } from '../store';
import { Settings as SettingsIcon, Scale, Ruler, Download, Upload, Trash2, FlaskConical, Database, Info } from 'lucide-react';
import { generateTestData } from '../utils/testData';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { toast } from '../hooks/useToast';

export function Settings() {
  const { settings, updateSettings, bodyWeightEntries, measurementEntries, exerciseLogs, programs } = useStore();
  const [clearConfirm, setClearConfirm] = useState(false);

  const handleExport = () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      bodyWeightEntries,
      measurementEntries,
      exerciseLogs,
      programs,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dynamis-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (!data.version || !data.settings) {
          toast.error('Invalid backup file format');
          return;
        }

        // Clear localStorage and reload with new data
        localStorage.setItem('dynamis-storage', JSON.stringify({
          state: {
            settings: data.settings,
            bodyWeightEntries: data.bodyWeightEntries || [],
            measurementEntries: data.measurementEntries || [],
            measurementTypes: data.measurementTypes || useStore.getState().measurementTypes,
            exercises: data.exercises || useStore.getState().exercises,
            exerciseLogs: data.exerciseLogs || [],
            programs: data.programs || [],
          },
          version: 0,
        }));
        toast.success('Data imported, reloading...');
        setTimeout(() => window.location.reload(), 1000);
      } catch {
        toast.error('Failed to import backup file');
      }
    };
    input.click();
  };

  const handleClearData = () => {
    localStorage.removeItem('dynamis-storage');
    toast.success('All data cleared, reloading...');
    setTimeout(() => window.location.reload(), 1000);
  };

  const handleSeedTestData = () => {
    const testData = generateTestData(settings);
    const currentState = useStore.getState();
    
    localStorage.setItem('dynamis-storage', JSON.stringify({
      state: {
        ...currentState,
        bodyWeightEntries: [...currentState.bodyWeightEntries, ...testData.bodyWeightEntries],
        measurementEntries: [...currentState.measurementEntries, ...testData.measurementEntries],
        exerciseLogs: [...currentState.exerciseLogs, ...testData.exerciseLogs],
        programs: currentState.programs.length > 0 ? currentState.programs : testData.programs,
      },
      version: 0,
    }));
    toast.success('Test data added, reloading...');
    setTimeout(() => window.location.reload(), 1000);
  };

  const dataStats = {
    weightEntries: bodyWeightEntries.length,
    measurements: measurementEntries.length,
    workouts: exerciseLogs.length,
    programs: programs.length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-surface-400 mt-1">Customize your experience</p>
      </div>

      {/* Units */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-primary-500/20 rounded-xl">
            <SettingsIcon className="w-5 h-5 text-primary-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">Units</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-surface-800 border border-surface-700 rounded-xl">
            <div className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-surface-400" />
              <div>
                <p className="font-medium text-white">Weight Unit</p>
                <p className="text-sm text-surface-500">For body weight and exercise weights</p>
              </div>
            </div>
            <select
              className="input w-24 py-2"
              value={settings.weightUnit}
              onChange={(e) => {
                updateSettings({ weightUnit: e.target.value as 'kg' | 'lbs' });
                toast.success(`Weight unit set to ${e.target.value}`);
              }}
            >
              <option value="kg">kg</option>
              <option value="lbs">lbs</option>
            </select>
          </div>

          <div className="flex items-center justify-between p-3 bg-surface-800 border border-surface-700 rounded-xl">
            <div className="flex items-center gap-3">
              <Ruler className="w-5 h-5 text-surface-400" />
              <div>
                <p className="font-medium text-white">Measurement Unit</p>
                <p className="text-sm text-surface-500">For body measurements</p>
              </div>
            </div>
            <select
              className="input w-24 py-2"
              value={settings.measurementUnit}
              onChange={(e) => {
                updateSettings({ measurementUnit: e.target.value as 'cm' | 'in' });
                toast.success(`Measurement unit set to ${e.target.value}`);
              }}
            >
              <option value="cm">cm</option>
              <option value="in">in</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-emerald-500/20 rounded-xl">
            <Database className="w-5 h-5 text-emerald-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">Data Management</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="p-4 bg-surface-800 border border-surface-700 rounded-xl text-center">
            <p className="text-2xl font-bold text-white">{dataStats.weightEntries}</p>
            <p className="text-xs text-surface-500 uppercase tracking-wide mt-1">Weight</p>
          </div>
          <div className="p-4 bg-surface-800 border border-surface-700 rounded-xl text-center">
            <p className="text-2xl font-bold text-white">{dataStats.measurements}</p>
            <p className="text-xs text-surface-500 uppercase tracking-wide mt-1">Measurements</p>
          </div>
          <div className="p-4 bg-surface-800 border border-surface-700 rounded-xl text-center">
            <p className="text-2xl font-bold text-white">{dataStats.workouts}</p>
            <p className="text-xs text-surface-500 uppercase tracking-wide mt-1">Workouts</p>
          </div>
          <div className="p-4 bg-surface-800 border border-surface-700 rounded-xl text-center">
            <p className="text-2xl font-bold text-white">{dataStats.programs}</p>
            <p className="text-xs text-surface-500 uppercase tracking-wide mt-1">Programs</p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleSeedTestData}
            className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white font-semibold py-2.5 px-5 rounded-lg transition-all duration-150"
          >
            <FlaskConical className="w-5 h-5" />
            Seed Test Data
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleExport}
              className="flex items-center justify-center gap-2 btn-secondary"
            >
              <Download className="w-5 h-5" />
              Export
            </button>
            <button
              onClick={handleImport}
              className="flex items-center justify-center gap-2 btn-secondary"
            >
              <Upload className="w-5 h-5" />
              Import
            </button>
          </div>
          <button
            onClick={() => setClearConfirm(true)}
            className="w-full flex items-center justify-center gap-2 btn-danger"
          >
            <Trash2 className="w-5 h-5" />
            Clear All Data
          </button>
        </div>
      </div>

      {/* About */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-surface-800 rounded-xl">
            <Info className="w-5 h-5 text-surface-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">About Dynamis</h2>
        </div>
        <div className="space-y-3 text-surface-400">
          <div className="flex items-center justify-between p-3 bg-surface-800 border border-surface-700 rounded-xl">
            <span className="text-surface-500">Version</span>
            <span className="font-mono text-white">1.0.0</span>
          </div>
          <p className="text-sm leading-relaxed">
            Dynamis is a workout tracker app designed to help you monitor your fitness progress. 
            Track your body weight, measurements, and exercise progress all in one place.
          </p>
          <p className="text-xs text-surface-500 p-3 bg-surface-800/50 border border-surface-700/50 rounded-lg">
            💾 All data is stored locally in your browser. Use the export feature to backup your data regularly.
          </p>
        </div>
      </div>

      {/* Clear Data Confirmation */}
      <ConfirmDialog
        isOpen={clearConfirm}
        onClose={() => setClearConfirm(false)}
        onConfirm={handleClearData}
        title="Clear all data?"
        message="This will permanently delete all your weight entries, measurements, workout logs, and programs. This action cannot be undone."
        confirmLabel="Delete Everything"
        variant="danger"
      />
    </div>
  );
}
