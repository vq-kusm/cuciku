import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  MessageCircle,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Receipt,
  Trash2,
  MapPin,
  Lock,
  Banknote,
} from 'lucide-react';
import { LaundryStatus, Order, Outlet } from '../types';
import {
  formatRupiah,
  formatQty,
  formatTanggalSingkat,
  formatJam,
  getStatusLabel,
  getNextStatus,
  getNextStatusButtonLabel,
  buildReadyPickupWhatsAppUrl,
} from '../utils/format';

type FilterType = 'semua' | 'belum_lunas' | 'proses' | 'siap_diambil' | 'selesai';

interface PesananTabProps {
  orders: Order[];
  activeOutlet: Outlet;
  onAdvanceStatus: (orderId: string, nextStatus: LaundryStatus) => void;
  onOpenSettleModal: (order: Order) => void;
  onOpenReceipt: (order: Order) => void;
  onRequestDeleteOrder: (order: Order) => void;
}

const LAUNDRY_STEPS: LaundryStatus[] = [
  'antrean',
  'dicuci',
  'disetrika',
  'siap_diambil',
  'selesai',
];

export const PesananTab: React.FC<PesananTabProps> = ({
  orders,
  activeOutlet,
  onAdvanceStatus,
  onOpenSettleModal,
  onOpenReceipt,
  onRequestDeleteOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('semua');

  const outletOrders = useMemo(
    () =>
      orders
        .filter((o) => o.outletId === activeOutlet.id)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [orders, activeOutlet.id]
  );

  const unpaidCount = useMemo(
    () => outletOrders.filter((o) => o.paymentStatus !== 'lunas').length,
    [outletOrders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return outletOrders.filter((o) => {
      // Filter check
      if (activeFilter === 'belum_lunas' && o.paymentStatus === 'lunas') {
        return false;
      }
      if (
        activeFilter === 'proses' &&
        !['antrean', 'dicuci', 'disetrika'].includes(o.laundryStatus)
      ) {
        return false;
      }
      if (
        activeFilter === 'siap_diambil' &&
        o.laundryStatus !== 'siap_diambil'
      ) {
        return false;
      }
      if (activeFilter === 'selesai' && o.laundryStatus !== 'selesai') {
        return false;
      }

      // Search check
      if (!q) return true;
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.rackNumber.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    });
  }, [outletOrders, activeFilter, searchQuery]);

  const filterButtons: { id: FilterType; label: string; count?: number }[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'belum_lunas', label: 'Belum Lunas', count: unpaidCount },
    { id: 'proses', label: 'Proses' },
    { id: 'siap_diambil', label: 'Siap Diambil' },
    { id: 'selesai', label: 'Selesai' },
  ];

  return (
    <div className="p-3.5 space-y-3 pb-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama pelanggan, ID nota, atau rak..."
          className="w-full h-12 pl-10 pr-10 rounded-xl border border-slate-200 bg-white focus:border-sky-600 focus:outline-none text-sm text-slate-900 placeholder:text-slate-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Pills (Interactive Filter Buttons) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterButtons.map((btn) => {
          const isActive = activeFilter === btn.id;
          const isUnpaidFilter = btn.id === 'belum_lunas';
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setActiveFilter(btn.id)}
              className={`shrink-0 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                isActive
                  ? isUnpaidFilter
                    ? 'bg-rose-700 text-white border-rose-700'
                    : 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{btn.label}</span>
              {btn.count !== undefined && btn.count > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                    isActive
                      ? 'bg-white text-rose-700'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {btn.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Order Cards */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-1.5">
          <p className="text-sm font-bold text-slate-800">
            Tidak ada pesanan ditemukan
          </p>
          <p className="text-xs text-slate-500">
            Ubah kata kunci pencarian atau pilih filter status lainnya.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const remaining = Math.max(0, order.total - order.paidAmount);
            const nextStatus = getNextStatus(order.laundryStatus);
            const nextStatusLabel = getNextStatusButtonLabel(order.laundryStatus);
            const currentStepIdx = LAUNDRY_STEPS.indexOf(order.laundryStatus);
            const waReadyUrl = buildReadyPickupWhatsAppUrl(
              order,
              activeOutlet.name
            );
            const hasPhone = order.customerPhone.replace(/\D/g, '').length >= 8;

            return (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
              >
                {/* Top Row: Customer Name & Payment Status */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-slate-900 truncate">
                      {order.customerName}
                    </h3>
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5 tabular-nums">
                      <span className="font-mono font-bold text-slate-700">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatTanggalSingkat(order.createdAt)},{' '}
                        {formatJam(order.createdAt)}
                      </span>
                      {order.rackNumber && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-bold text-sky-800">
                            <MapPin className="w-3 h-3" />
                            {order.rackNumber}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Semantic Payment Status Indicator */}
                  {order.paymentStatus === 'lunas' ? (
                    <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      LUNAS
                    </span>
                  ) : order.paymentStatus === 'dp' ? (
                    <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-extrabold tabular-nums">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      DP · Kurang {formatRupiah(remaining)}
                    </span>
                  ) : (
                    <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-extrabold">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      BELUM LUNAS
                    </span>
                  )}
                </div>

                {/* Items Summary & Total */}
                <div className="rounded-xl bg-slate-50 px-3 py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="text-xs font-semibold text-slate-800 truncate"
                      >
                        {item.serviceName}{' '}
                        <span className="text-slate-500 font-medium tabular-nums">
                          ({formatQty(item.qty, item.unit)})
                        </span>
                      </div>
                    ))}
                    {order.notes && (
                      <div className="text-[11px] text-slate-600 italic truncate">
                        Catatan: {order.notes}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-sm font-extrabold text-slate-900">
                      {formatRupiah(order.total)}
                    </div>
                    {remaining > 0 && (
                      <div className="text-[11px] font-bold text-rose-700">
                        Sisa: {formatRupiah(remaining)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Laundry Status Stepper Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      Status Cucian
                    </span>
                    <span className="font-bold text-slate-900">
                      {getStatusLabel(order.laundryStatus)}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {LAUNDRY_STEPS.map((step, idx) => {
                      const reached = idx <= currentStepIdx;
                      return (
                        <div
                          key={step}
                          title={getStatusLabel(step)}
                          className={`h-2 rounded-full transition-colors ${
                            order.laundryStatus === 'selesai'
                              ? 'bg-emerald-600'
                              : reached
                                ? 'bg-sky-600'
                                : 'bg-slate-200'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Primary & Secondary Quick Actions */}
                <div className="space-y-2 pt-1">
                  {/* Ready for Pickup WhatsApp Button */}
                  {order.laundryStatus === 'siap_diambil' && hasPhone && (
                    <a
                      href={waReadyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Kabari Selesai (WA)</span>
                    </a>
                  )}

                  {/* Row of operational action buttons */}
                  <div className="flex flex-wrap gap-2">
                    {nextStatus && nextStatusLabel && (
                      <button
                        type="button"
                        onClick={() => onAdvanceStatus(order.id, nextStatus)}
                        className="flex-1 min-w-[140px] min-h-[44px] px-3 rounded-xl bg-sky-700 hover:bg-sky-800 active:bg-sky-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>{nextStatusLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}

                    {order.paymentStatus !== 'lunas' && (
                      <button
                        type="button"
                        onClick={() => onOpenSettleModal(order)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Banknote className="w-4 h-4 shrink-0" />
                        <span>Lunasi</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenReceipt(order)}
                      className="min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Receipt className="w-4 h-4 shrink-0" />
                      <span>Lihat Nota</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRequestDeleteOrder(order)}
                      aria-label={`Batalkan atau hapus nota ${order.id}`}
                      className="min-h-[44px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <Lock className="w-3 h-3 shrink-0" />
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Batalkan</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
