import { useStore } from '../store';
import { format, subDays, parseISO } from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Scale, Ruler, Dumbbell, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { bodyWeightEntries, measurementEntries, exerciseLogs, programs, settings } = useStore();

  // Get recent weight data (last 30 days)
  const thirtyDaysAgo = subDays(new Date(), 30);
  const recentWeightData = bodyWeightEntries
    .filter((e) => parseISO(e.date) >= thirtyDaysAgo)
    .map((e) => ({
      date: format(parseISO(e.date), 'MMM d'),
      weight: e.weight,
    }));

  // Calculate weight change
  const latestWeight = bodyWeightEntries[bodyWeightEntries.length - 1]?.weight;
  const previousWeight = bodyWeightEntries[bodyWeightEntries.length - 2]?.weight;
  const weightChange = latestWeight && previousWeight ? latestWeight - previousWeight : null;

  // Count stats
  const totalWorkouts = exerciseLogs.length;
  const uniqueDays = new Set(exerciseLogs.map((l) => l.date)).size;
  const activeProgram = programs.find((p) => p.isActive);

  const stats = [
    {
      label: 'Current Weight',
      value: latestWeight ? `${latestWeight} ${settings.weightUnit}` : 'No data',
      icon: Scale,
      change: weightChange,
      link: '/weight',
    },
    {
      label: 'Measurements',
      value: `${measurementEntries.length} entries`,
      icon: Ruler,
      link: '/measurements',
    },
    {
      label: 'Workouts Logged',
      value: `${totalWorkouts}`,
      icon: Dumbbell,
      subtitle: `${uniqueDays} unique days`,
      link: '/exercises',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Track your fitness journey
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.link} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                {stat.subtitle && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {stat.subtitle}
                  </p>
                )}
                {stat.change !== undefined && stat.change !== null && (
                  <div className="flex items-center gap-1 mt-2">
                    {stat.change > 0 ? (
                      <>
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-500">+{stat.change.toFixed(1)}</span>
                      </>
                    ) : stat.change < 0 ? (
                      <>
                        <TrendingDown className="w-4 h-4 text-red-500" />
                        <span className="text-sm text-red-500">{stat.change.toFixed(1)}</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-400">No change</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                <stat.icon className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Weight Chart */}
      {recentWeightData.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Weight Trend (Last 30 Days)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={recentWeightData}>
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
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={{ fill: '#0ea5e9', strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#0ea5e9' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Active Program */}
      {activeProgram && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Active Program</h2>
            <Link to="/programs" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View All
            </Link>
          </div>
          <div className="p-4 bg-gradient-to-r from-primary-500/10 to-accent-500/10 rounded-lg">
            <h3 className="font-semibold text-lg">{activeProgram.name}</h3>
            {activeProgram.description && (
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                {activeProgram.description}
              </p>
            )}
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {activeProgram.days.length} workout days
            </p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link
            to="/weight"
            className="flex flex-col items-center gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <Scale className="w-6 h-6 text-primary-600" />
            <span className="text-sm font-medium">Log Weight</span>
          </Link>
          <Link
            to="/measurements"
            className="flex flex-col items-center gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <Ruler className="w-6 h-6 text-primary-600" />
            <span className="text-sm font-medium">Log Measurement</span>
          </Link>
          <Link
            to="/exercises"
            className="flex flex-col items-center gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <Dumbbell className="w-6 h-6 text-primary-600" />
            <span className="text-sm font-medium">Log Workout</span>
          </Link>
          <Link
            to="/programs"
            className="flex flex-col items-center gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <TrendingUp className="w-6 h-6 text-primary-600" />
            <span className="text-sm font-medium">View Programs</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
