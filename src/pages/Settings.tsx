import { useStore } from '../store';
import { Settings as SettingsIcon, Moon, Sun, Scale, Ruler, Download, Upload, Trash2, FlaskConical } from 'lucide-react';
import { generateTestData } from '../utils/testData';

export function Settings() {
  const { settings, updateSettings, bodyWeightEntries, measurementEntries, exerciseLogs, programs } = useStore();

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
          alert('Invalid backup file format.');
          return;
        }

        if (confirm('This will replace all your current data. Are you sure?')) {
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
          window.location.reload();
        }
      } catch {
        alert('Failed to import backup file. Please check the file format.');
      }
    };
    input.click();
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to delete ALL your data? This cannot be undone!')) {
      if (confirm('This is your last chance to cancel. Delete everything?')) {
        localStorage.removeItem('dynamis-storage');
        window.location.reload();
      }
    }
  };

  const handleSeedTestData = () => {
    if (confirm('This will add test data for body weight, measurements, and exercise logs. Continue?')) {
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
      window.location.reload();
    }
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
        <h1 className="text-2xl md:text-3xl font-bold">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Customize your experience
        </p>
      </div>

      {/* Units */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
            <SettingsIcon className="w-5 h-5 text-primary-600" />
          </div>
          <h2 className="text-lg font-semibold">Units</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium">Weight Unit</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  For body weight and exercise weights
                </p>
              </div>
            </div>
            <select
              className="input w-24"
              value={settings.weightUnit}
              onChange={(e) => updateSettings({ weightUnit: e.target.value as 'kg' | 'lbs' })}
            >
              <option value="kg">kg</option>
              <option value="lbs">lbs</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Ruler className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium">Measurement Unit</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  For body measurements
                </p>
              </div>
            </div>
            <select
              className="input w-24"
              value={settings.measurementUnit}
              onChange={(e) => updateSettings({ measurementUnit: e.target.value as 'cm' | 'in' })}
            >
              <option value="cm">cm</option>
              <option value="in">in</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-accent-100 dark:bg-accent-900/30 rounded-lg">
            {settings.darkMode ? (
              <Moon className="w-5 h-5 text-accent-600" />
            ) : (
              <Sun className="w-5 h-5 text-accent-600" />
            )}
          </div>
          <h2 className="text-lg font-semibold">Appearance</h2>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Dark Mode</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Toggle dark/light theme
            </p>
          </div>
          <button
            onClick={() => {
              const newMode = !settings.darkMode;
              updateSettings({ darkMode: newMode });
              document.documentElement.classList.toggle('dark', newMode);
            }}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              settings.darkMode ? 'bg-primary-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                settings.darkMode ? 'left-7' : 'left-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
            <Download className="w-5 h-5 text-green-600" />
          </div>
          <h2 className="text-lg font-semibold">Data Management</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
            <p className="text-2xl font-bold">{dataStats.weightEntries}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Weight Entries</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
            <p className="text-2xl font-bold">{dataStats.measurements}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Measurements</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
            <p className="text-2xl font-bold">{dataStats.workouts}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Workout Logs</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
            <p className="text-2xl font-bold">{dataStats.programs}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Programs</p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleSeedTestData}
            className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            <FlaskConical className="w-5 h-5" />
            Seed Test Data
          </button>
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-center gap-2 btn-secondary"
          >
            <Download className="w-5 h-5" />
            Export Data
          </button>
          <button
            onClick={handleImport}
            className="w-full flex items-center justify-center gap-2 btn-secondary"
          >
            <Upload className="w-5 h-5" />
            Import Data
          </button>
          <button
            onClick={handleClearData}
            className="w-full flex items-center justify-center gap-2 btn-danger"
          >
            <Trash2 className="w-5 h-5" />
            Clear All Data
          </button>
        </div>
      </div>

      {/* About */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">About Dynamis</h2>
        <div className="space-y-2 text-gray-500 dark:text-gray-400">
          <p>
            <strong className="text-gray-700 dark:text-gray-300">Version:</strong> 1.0.0
          </p>
          <p>
            Dynamis is a workout tracker app designed to help you monitor your fitness progress. 
            Track your body weight, measurements, and exercise progress all in one place.
          </p>
          <p className="text-sm mt-4">
            All data is stored locally in your browser. Use the export feature to backup your data.
          </p>
        </div>
      </div>
    </div>
  );
}
