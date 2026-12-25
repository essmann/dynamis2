import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { ToastData } from '../components/Toast';

interface ToastStore {
  toasts: ToastData[];
  addToast: (toast: Omit<ToastData, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: uuidv4() }].slice(-5), // Keep max 5 toasts
    })),
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

// Convenience functions
export const toast = {
  success: (message: string, action?: ToastData['action']) =>
    useToast.getState().addToast({ type: 'success', message, action }),
  error: (message: string, action?: ToastData['action']) =>
    useToast.getState().addToast({ type: 'error', message, action }),
  info: (message: string, action?: ToastData['action']) =>
    useToast.getState().addToast({ type: 'info', message, action }),
};
