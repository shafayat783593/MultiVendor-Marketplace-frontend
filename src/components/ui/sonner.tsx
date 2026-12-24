'use client';

import { Toaster as SonnerToaster, toast as sonnerToast } from 'sonner';
import type { ExternalToast } from 'sonner';

type ToastOptions = ExternalToast;

/**
 * Toaster that mounts the sonner toast component. Render once near the root
 * of the app so every client component can call `useToast()`.
 */
export function Toaster() {
  return (
    <SonnerToaster
      richColors
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: 'group',
          description: 'text-sm',
          actionButton: 'text-sm',
          cancelButton: 'text-sm',
        },
      }}
    />
  );
}

/**
 * Thin wrapper around sonner so the rest of the app isn't coupled to it.
 * `toast` is the sonner toast function (callable and has .success/.error/etc).
 */
export function useToast() {
  return {
    toast: sonnerToast,
    success: (message: string, options?: ToastOptions) =>
      sonnerToast.success(message, options),
    error: (message: string, options?: ToastOptions) =>
      sonnerToast.error(message, options),
    info: (message: string, options?: ToastOptions) =>
      sonnerToast.info(message, options),
    warning: (message: string, options?: ToastOptions) =>
      sonnerToast.warning(message, options),
    promise: sonnerToast.promise,
    dismiss: sonnerToast.dismiss,
  };
}
