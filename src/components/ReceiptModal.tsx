import React from 'react';
import {
  X,
  MessageCircle,
  Printer,
  CheckCircle2,
  ExternalLink,
  Copy,
} from 'lucide-react';
import { Order, Outlet } from '../types';
import {
  formatRupiah,
  formatQty,
  formatTanggalJam,
  buildReceiptWhatsAppUrl,
} from '../utils/format';

interface ReceiptModalProps {
  order: Order | null;
  outlet: Outlet;
  onClose: () => void;
  onPrintBluetooth: (orderId: string) => void;
  onOpenTrackingPage: (orderId: string) => void;
  onCopyTrackingLink: (url: string) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  outlet,
  onClose,
  onPrintBluetooth,
  onOpenTrackingPage,
  onCopyTrackingLink,
}) => {
  if (!order) return null;

  const remaining = Math.max(0, order.total - order.paidAmount);
  const trackingUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?nota=${encodeURIComponent(order.id)}`
      : `?nota=${encodeURIComponent(order.id)}`;
  const waUrl = buildReceiptWhatsAppUrl(order, outlet.name, trackingUrl);
  const hasPhone = order.customerPhone.replace(/\D/g, '').length >= 8;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="bg-slate-100 w-full max-w-[440px] max-h-[92vh] rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <h2 id="receipt-modal-title" className="text-base font-bold text-slate-900">
              Nota Digital · {order.id}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup nota"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable 58mm Thermal Receipt Preview */}
        <div className="flex-1 overflow-y-auto p-4 flex justify-center">
          <div className="w-full max-w-[300px] bg-white border border-slate-300 shadow-sm px-4 py-5 font-mono text-[12px] leading-relaxed text-slate-900">
            {/* Store Header */}
            <div className="text-center border-b border-dashed border-slate-400 pb-3">
              <div className="text-sm font-bold tracking-tight uppercase">
                {outlet.name}
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">{outlet.address}</div>
              <div className="text-[11px] text-slate-600">Telp/WA: {outlet.phone}</div>
            </div>

            {/* Order Meta */}
            <div className="py-2.5 border-b border-dashed border-slate-400 space-y-1">
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">No. Nota</span>
                <span className="font-bold">{order.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Tanggal</span>
                <span className="text-right tabular-nums">
                  {formatTanggalJam(order.createdAt)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Pelanggan</span>
                <span className="font-semibold text-right truncate max-w-[165px]">
                  {order.customerName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">No. WA</span>
                <span className="tabular-nums">{order.customerPhone || '-'}</span>
              </div>
              {order.rackNumber && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">Lokasi Rak</span>
                  <span className="font-bold">{order.rackNumber}</span>
                </div>
              )}
            </div>

            {/* Line Items */}
            <div className="py-2.5 border-b border-dashed border-slate-400 space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx}>
                  <div className="font-semibold">{item.serviceName}</div>
                  <div className="flex justify-between text-slate-700 tabular-nums">
                    <span>
                      {formatQty(item.qty, item.unit)} x {formatRupiah(item.price)}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
              {order.notes && (
                <div className="pt-1 text-[11px] text-slate-700">
                  Catatan: {order.notes}
                </div>
              )}
            </div>

            {/* Payment Totals */}
            <div className="py-2.5 border-b border-dashed border-slate-400 space-y-1 tabular-nums">
              <div className="flex justify-between text-[13px] font-bold">
                <span>TOTAL TAGIHAN</span>
                <span>{formatRupiah(order.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Dibayar ({order.paymentMethod})</span>
                <span>{formatRupiah(order.paidAmount)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Sisa Tagihan</span>
                <span>{formatRupiah(remaining)}</span>
              </div>
              <div className="pt-1 text-center font-bold border border-slate-800 py-1 mt-1.5">
                {order.paymentStatus === 'lunas'
                  ? 'STATUS: LUNAS'
                  : order.paymentStatus === 'dp'
                    ? `STATUS: DP (KURANG ${formatRupiah(remaining)})`
                    : 'STATUS: BELUM LUNAS'}
              </div>
            </div>

            {/* Estimate & Footer */}
            <div className="pt-2.5 text-center space-y-1">
              <div className="text-[11px] text-slate-600">Estimasi Selesai:</div>
              <div className="font-bold text-[12px] tabular-nums">
                {formatTanggalJam(order.estimatedDoneAt)}
              </div>
              <div className="pt-1.5 text-[11px] text-slate-700">
                Cek progress cucian dengan kode:{' '}
                <span className="font-bold">{order.id}</span>
              </div>
              <div className="pt-1 text-[11px] text-slate-600">
                Terima kasih atas kunjungan Anda. Simpan nota ini sebagai bukti pengambilan.
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white border-t border-slate-200 p-4 space-y-2 shrink-0">
          {hasPhone ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>Kirim Nota + Link Lacak ke WA</span>
            </a>
          ) : (
            <div className="w-full min-h-[44px] rounded-xl bg-slate-100 text-slate-500 font-semibold text-xs flex items-center justify-center px-3 text-center">
              Nomor WhatsApp pelanggan belum diisi untuk kirim nota WA
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onOpenTrackingPage(order.id)}
              className="min-h-[44px] rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-bold text-xs flex items-center justify-center gap-1.5 px-2.5 transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>Lihat Halaman Lacak</span>
            </button>
            <button
              type="button"
              onClick={() => onCopyTrackingLink(trackingUrl)}
              className="min-h-[44px] rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 px-2.5 transition-colors"
            >
              <Copy className="w-4 h-4 shrink-0" />
              <span>Salin Link Lacak</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onPrintBluetooth(order.id)}
              className="min-h-[46px] rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold text-xs flex items-center justify-center gap-2 px-3 transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Cetak Bluetooth</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center justify-center transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
