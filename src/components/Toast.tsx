import React from 'react';
import { CheckCircle2, AlertCircle, Printer } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  variant?: 'success' | 'error' | 'printer';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  if (!toast) return null;

  const isError = toast.variant === 'error';
  const isPrinter = toast.variant === 'printer';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-[420px] pointer-events-none"
    >
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold ${
          isError
            ? 'bg-rose-900 text-white border-rose-800'
            : isPrinter
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-emerald-900 text-white border-emerald-800'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-5 h-5 text-rose-300 shrink-0" />
        ) : isPrinter ? (
          <Printer className="w-5 h-5 text-sky-300 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
        )}
        <span className="leading-snug">{toast.text}</span>
      </div>
    </div>
  );
};
