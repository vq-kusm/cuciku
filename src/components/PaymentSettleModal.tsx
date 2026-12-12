import React, { useState } from 'react';
import { X, CheckCircle2, Banknote, QrCode, Building2 } from 'lucide-react';
import { Order, PaymentMethod } from '../types';
import { formatRupiah } from '../utils/format';

interface PaymentSettleModalProps {
  order: Order | null;
  onConfirm: (order: Order, method: PaymentMethod) => void;
  onClose: () => void;
}

export const PaymentSettleModal: React.FC<PaymentSettleModalProps> = ({
  order,
  onConfirm,
  onClose,
}) => {
  const [method, setMethod] = useState<PaymentMethod>('Tunai');

  if (!order) return null;

  const remaining = Math.max(0, order.total - order.paidAmount);

  const methods: { id: PaymentMethod; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'Tunai', label: 'Tunai', icon: Banknote },
    { id: 'QRIS', label: 'QRIS', icon: QrCode },
    { id: 'Transfer', label: 'Transfer', icon: Building2 },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settle-modal-title"
    >
      <div className="bg-white w-full max-w-[440px] rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="settle-modal-title" className="text-base font-bold text-slate-900">
              Pelunasan Nota {order.id}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Pelanggan: {order.customerName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pelunasan"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-sm tabular-nums">
          <div className="flex justify-between text-slate-600">
            <span>Total Tagihan</span>
            <span className="font-semibold text-slate-900">{formatRupiah(order.total)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Sudah Dibayar</span>
            <span>{formatRupiah(order.paidAmount)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-bold text-slate-900">
            <span>Sisa yang Harus Dibayar</span>
            <span className="text-sky-700">{formatRupiah(remaining)}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            Pilih Metode Pelunasan
          </label>
          <div className="grid grid-cols-3 gap-2">
            {methods.map((m) => {
              const Icon = m.icon;
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`min-h-[52px] rounded-xl border-2 flex flex-col items-center justify-center gap-1 text-xs font-bold transition-colors ${
                    active
                      ? 'border-sky-600 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(order, method)}
            className="flex-[2] min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Lunasi {formatRupiah(remaining)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
