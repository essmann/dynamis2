import { useStore } from '../store';
import { format, subDays, parseISO } from 'date-fns';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Scale, Ruler, Dumbbell, TrendingUp, TrendingDown, Minus, Flame, Zap, Target } from 'lucide-react';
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

  // Calculate streak (consecutive days with workouts)
  const sortedDates = [...new Set(exerciseLogs.map(l => l.date))].sort().reverse();
  let streak = 0;
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  
  if (sortedDates[0] === today || sortedDates[0] === yesterday) {
    streak = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const current = parseISO(sortedDates[i - 1]);
      const prev = parseISO(sortedDates[i]);
      const diff = (current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
      if (diff <= 1) {
        streak++;
      } else {
        break;
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-surface-900 via-surface-900 to-primary-950 border border-surface-800 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            {getGreeting()}
          </h1>
          <p className="text-surface-400 mt-2 text-lg">
            {getMotivationalMessage(streak, totalWorkouts)}
          </p>
        </div>
        
        {/* Quick Stats Row */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-primary-400">
              <Flame className="w-5 h-5" />
              <span className="text-2xl font-bold text-white">{streak}</span>
            </div>
            <span className="text-xs text-surface-500 uppercase tracking-wide">Day Streak</span>
          </div>
          <div className="text-center border-x border-surface-800">
            <div className="flex items-center justify-center gap-1 text-accent-400">
              <Zap className="w-5 h-5" />
              <span className="text-2xl font-bold text-white">{totalWorkouts}</span>
            </div>
            <span className="text-xs text-surface-500 uppercase tracking-wide">Workouts</span>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-emerald-400">
              <Target className="w-5 h-5" />
              <span className="text-2xl font-bold text-white">{uniqueDays}</span>
            </div>
            <span className="text-xs text-surface-500 uppercase tracking-wide">Active Days</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/weight" className="card group hover:border-surface-700 transition-all duration-150">
          <div className="flex items-start justify-between">
            <div>
              <p className="stat-label">Current Weight</p>
              <p className="stat-value mt-1">
                {latestWeight ? `${latestWeight}` : '—'}
                <span className="text-lg text-surface-500 ml-1">{latestWeight ? settings.weightUnit : ''}</span>
              </p>
              {weightChange !== null && (
                <div className="flex items-center gap-1 mt-2">
                  {weightChange > 0 ? (
                    <>
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm text-emerald-400">+{weightChange.toFixed(1)}</span>
                    </>
                  ) : weightChange < 0 ? (
                    <>
                      <TrendingDown className="w-4 h-4 text-primary-400" />
                      <span className="text-sm text-primary-400">{weightChange.toFixed(1)}</span>
                    </>
                  ) : (
                    <>
                      <Minus className="w-4 h-4 text-surface-500" />
                      <span className="text-sm text-surface-500">No change</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="p-3 bg-surface-800 group-hover:bg-primary-500/20 rounded-xl transition-colors">
              <Scale className="w-6 h-6 text-primary-400" />
            </div>
          </div>
        </Link>

        <Link to="/measurements" className="card group hover:border-surface-700 transition-all duration-150">
          <div className="flex items-start justify-between">
            <div>
              <p className="stat-label">Measurements</p>
              <p className="stat-value mt-1">{measurementEntries.length}</p>
              <p className="text-sm text-surface-500 mt-2">entries logged</p>
            </div>
            <div className="p-3 bg-surface-800 group-hover:bg-accent-500/20 rounded-xl transition-colors">
              <Ruler className="w-6 h-6 text-accent-400" />
            </div>
          </div>
        </Link>

        <Link to="/exercises" className="card group hover:border-surface-700 transition-all duration-150">
          <div className="flex items-start justify-between">
            <div>
              <p className="stat-label">Workouts</p>
              <p className="stat-value mt-1">{totalWorkouts}</p>
              <p className="text-sm text-surface-500 mt-2">{uniqueDays} unique days</p>
            </div>
            <div className="p-3 bg-surface-800 group-hover:bg-emerald-500/20 rounded-xl transition-colors">
              <Dumbbell className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </Link>
      </div>

      {/* Weight Chart */}
      {recentWeightData.length > 1 && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Weight Trend</h2>
            <span className="text-sm text-surface-500">Last 30 days</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={recentWeightData}>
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
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fill="url(#weightGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Active Program */}
      {activeProgram && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Active Program</h2>
            <Link to="/programs" className="text-sm font-medium text-primary-400 hover:text-primary-300 transition-colors">
              View All →
            </Link>
          </div>
          <div className="p-4 bg-surface-800 border border-surface-700 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
                <Target className="w-6 h-6 text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">{activeProgram.name}</h3>
                <p className="text-sm text-surface-400">
                  {activeProgram.days.length} workout days
                </p>
              </div>
            </div>
            {activeProgram.description && (
              <p className="text-sm text-surface-500 mt-3 pl-15">
                {activeProgram.description}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link
            to="/weight"
            className="flex flex-col items-center gap-3 p-4 bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-surface-600 rounded-xl transition-all duration-150 group"
          >
            <Scale className="w-6 h-6 text-primary-400 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium text-surface-200">Log Weight</span>
          </Link>
          <Link
            to="/measurements"
            className="flex flex-col items-center gap-3 p-4 bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-surface-600 rounded-xl transition-all duration-150 group"
          >
            <Ruler className="w-6 h-6 text-accent-400 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium text-surface-200">Measure</span>
          </Link>
          <Link
            to="/exercises"
            className="flex flex-col items-center gap-3 p-4 bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-surface-600 rounded-xl transition-all duration-150 group"
          >
            <Dumbbell className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium text-surface-200">Log Workout</span>
          </Link>
          <Link
            to="/programs"
            className="flex flex-col items-center gap-3 p-4 bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-surface-600 rounded-xl transition-all duration-150 group"
          >
            <Target className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium text-surface-200">Programs</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getMotivationalMessage(streak: number, totalWorkouts: number): string {
  if (totalWorkouts === 0) {
    return "Ready to start your fitness journey? Let's go.";
  }
  if (streak >= 7) {
    return `${streak} day streak! You're on fire. Keep pushing.`;
  }
  if (streak >= 3) {
    return `${streak} days strong. Consistency builds champions.`;
  }
  if (streak >= 1) {
    return "You showed up. That's what matters.";
  }
  return "Time to get back at it. Your next PR awaits.";
}
