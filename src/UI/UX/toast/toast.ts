export type ToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
}

export interface ToastOptions {
  id?: string;
  duration?: number;
}

type Listener = (items: ToastItem[]) => void;

let nextId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();
const timers = new Map<string, number>();

function emit() {
  for (const listener of listeners) {
    listener(toasts);
  }
}

function dismissToast(id?: string) {
  if (id === undefined) {
    for (const timer of timers.values()) {
      window.clearTimeout(timer);
    }
    timers.clear();
    toasts = [];
    emit();
    return;
  }

  const existingTimer = timers.get(id);
  if (existingTimer !== undefined) {
    window.clearTimeout(existingTimer);
    timers.delete(id);
  }
  toasts = toasts.filter((item) => item.id !== id);
  emit();
}

function scheduleDismiss(id: string, duration: number) {
  const prev = timers.get(id);
  if (prev !== undefined) {
    window.clearTimeout(prev);
  }
  if (duration === Infinity || duration <= 0) return;
  const timer = window.setTimeout(() => {
    timers.delete(id);
    dismissToast(id);
  }, duration);
  timers.set(id, timer);
}

function pushToast(
  message: string,
  type: ToastType = 'default',
  options?: ToastOptions,
): string {
  const id = options?.id ?? `toast-${nextId++}`;
  const duration = options?.duration ?? (type === 'loading' ? Infinity : 3500);
  const item: ToastItem = { id, message, type, duration };

  const exists = toasts.some((t) => t.id === id);
  toasts = exists
    ? toasts.map((t) => (t.id === id ? item : t))
    : [...toasts.slice(-3), item];

  emit();
  scheduleDismiss(id, duration);
  return id;
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener);
  listener(toasts);
  return () => {
    listeners.delete(listener);
  };
}

export function pauseToastTimer(id: string): void {
  const timer = timers.get(id);
  if (timer !== undefined) {
    window.clearTimeout(timer);
    timers.delete(id);
  }
}

export function resumeToastTimer(id: string): void {
  const item = toasts.find((t) => t.id === id);
  if (item) {
    scheduleDismiss(id, Math.min(item.duration, 2000));
  }
}

interface ToastApi {
  (message: string, options?: ToastOptions): string;
  success: (message: string, options?: ToastOptions) => string;
  error: (message: string, options?: ToastOptions) => string;
  info: (message: string, options?: ToastOptions) => string;
  warning: (message: string, options?: ToastOptions) => string;
  loading: (message: string, options?: ToastOptions) => string;
  dismiss: (id?: string) => void;
}

const toast: ToastApi = Object.assign(
  (message: string, options?: ToastOptions) => pushToast(message, 'default', options),
  {
    success: (message: string, options?: ToastOptions) =>
      pushToast(message, 'success', options),
    error: (message: string, options?: ToastOptions) =>
      pushToast(message, 'error', options),
    info: (message: string, options?: ToastOptions) =>
      pushToast(message, 'info', options),
    warning: (message: string, options?: ToastOptions) =>
      pushToast(message, 'warning', options),
    loading: (message: string, options?: ToastOptions) =>
      pushToast(message, 'loading', options),
    dismiss: dismissToast,
  },
);

export { toast };
