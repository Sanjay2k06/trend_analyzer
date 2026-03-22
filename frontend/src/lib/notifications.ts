/**
 * Toast notification system
 */

export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

let toastListeners: Array<(toast: Toast) => void> = [];

/**
 * Show a toast notification
 */
export function showToast(message: string, type: ToastType = "info", duration: number = 3000) {
  const toast: Toast = {
    id: `${Date.now()}-${Math.random()}`,
    message,
    type,
    duration,
  };
  
  toastListeners.forEach((listener) => listener(toast));
}

/**
 * Subscribe to toast notifications
 */
export function subscribeToToasts(callback: (toast: Toast) => void) {
  toastListeners.push(callback);
  
  // Return unsubscribe function
  return () => {
    toastListeners = toastListeners.filter((listener) => listener !== callback);
  };
}

/**
 * Convenience methods
 */
export const toast = {
  success: (message: string, duration?: number) => showToast(message, "success", duration),
  error: (message: string, duration?: number) => showToast(message, "error", duration),
  info: (message: string, duration?: number) => showToast(message, "info", duration),
  warning: (message: string, duration?: number) => showToast(message, "warning", duration),
};
