import React, { useState, useEffect } from 'react';
import { Lock, X, Delete, ShieldCheck } from 'lucide-react';

interface PinModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  correctPin: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  title,
  description,
  correctPin,
  onSuccess,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError('');

    if (next.length === 4) {
      if (next === correctPin) {
        setTimeout(() => {
          onSuccess();
        }, 120);
      } else {
        setError('PIN salah. Coba lagi.');
        setTimeout(() => {
          setPin('');
        }, 450);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="bg-white w-full max-w-[440px] rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl p-5 pb-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-800 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 id="pin-modal-title" className="text-base font-bold text-slate-900">
                {title}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">{description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal PIN"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo PIN Hint */}
        <div className="mt-4 px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center gap-2 text-xs font-semibold text-sky-900">
          <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0" />
          <span>Petunjuk Demo — PIN Owner default: 1234</span>
        </div>

        {/* 4-dot PIN display */}
        <div className="mt-5 flex justify-center gap-4">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-colors ${
                  error
                    ? 'border-rose-500 bg-rose-50 text-rose-700'
                    : filled
                      ? 'border-sky-600 bg-sky-50 text-slate-900'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                {filled ? '●' : ''}
              </div>
            );
          })}
        </div>

        <div className="h-6 mt-2 text-center">
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        </div>

        {/* Tactile Numeric Keypad */}
        <div className="mt-2 grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-xl font-bold text-slate-900 transition-colors tabular-nums"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            className="h-14 rounded-xl bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-600 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-14 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-xl font-bold text-slate-900 transition-colors tabular-nums"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Hapus angka"
            className="h-14 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 flex items-center justify-center text-slate-700 transition-colors"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
