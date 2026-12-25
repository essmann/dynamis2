import { NavLink, Outlet } from 'react-router-dom';
import {
  Scale,
  Ruler,
  Dumbbell,
  ClipboardList,
  Settings,
  Flame,
} from 'lucide-react';
import { ToastContainer } from './Toast';
import { useToast } from '../hooks/useToast';

const navItems = [
  { to: '/', icon: Flame, label: 'Dashboard' },
  { to: '/weight', icon: Scale, label: 'Weight' },
  { to: '/measurements', icon: Ruler, label: 'Measure' },
  { to: '/exercises', icon: Dumbbell, label: 'Train' },
  { to: '/programs', icon: ClipboardList, label: 'Programs' },
];

export function Layout() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="min-h-screen bg-surface-950 text-surface-100">
      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-14 bg-surface-900/95 backdrop-blur-sm border-b border-surface-800 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            DYNAMIS
          </span>
        </div>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `p-2 rounded-lg transition-colors ${
              isActive ? 'bg-surface-800 text-primary-400' : 'text-surface-400 hover:text-surface-100'
            }`
          }
        >
          <Settings className="w-5 h-5" />
        </NavLink>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-surface-900 border-r border-surface-800 flex-col z-50">
        <div className="h-16 flex items-center px-6 border-b border-surface-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center shadow-glow">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">
              DYNAMIS
            </span>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150 ${
                  isActive
                    ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30'
                    : 'hover:bg-surface-800 text-surface-400 hover:text-surface-100 border border-transparent'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-surface-800">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150 ${
                isActive
                  ? 'bg-surface-800 text-surface-100'
                  : 'hover:bg-surface-800 text-surface-400 hover:text-surface-100'
              }`
            }
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </NavLink>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 pt-14 md:pt-0 pb-20 md:pb-8 min-h-screen">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface-900/95 backdrop-blur-sm border-t border-surface-800 z-50">
        <div className="flex justify-around items-center h-full px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center px-3 py-2 rounded-lg transition-all duration-150 min-w-[60px] ${
                  isActive
                    ? 'text-primary-400'
                    : 'text-surface-500 active:text-surface-300'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`${isActive ? 'scale-110' : ''} transition-transform duration-150`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs mt-1 font-medium ${isActive ? 'text-primary-400' : ''}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
