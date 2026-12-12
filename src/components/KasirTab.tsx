import React, { useState, useMemo } from 'react';
import {
  Search,
  UserPlus,
  Check,
  Plus,
  Minus,
  Trash2,
  Banknote,
  QrCode,
  Building2,
  Receipt,
  MapPin,
  StickyNote,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  Customer,
  OrderItem,
  PaymentMethod,
  PaymentStatus,
  ServicePreset,
} from '../types';
import { formatRupiah } from '../utils/format';

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  rackNumber: string;
  notes: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  dpAmount: number;
}

interface KasirTabProps {
  services: ServicePreset[];
  customers: Customer[];
  onCreateOrder: (payload: CreateOrderPayload) => void;
}

const QUICK_RACKS = ['Rak A-1', 'Rak A-2', 'Rak B-1', 'Rak B-2', 'Rak C-1'];

export const KasirTab: React.FC<KasirTabProps> = ({
  services,
  customers,
  onCreateOrder,
}) => {
  // Step 1: Customer
  const [customerQuery, setCustomerQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // Step 2: Services & Details
  const [cartItems, setCartItems] = useState<
    { service: ServicePreset; qtyInput: string; qty: number }[]
  >(() =>
    services.length > 0
      ? [{ service: services[0], qtyInput: '3', qty: 3 }]
      : []
  );
  const [rackNumber, setRackNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Step 3: Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Tunai');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('lunas');
  const [dpInput, setDpInput] = useState('');

  const [formError, setFormError] = useState('');

  // Filtered customers for quick lookup
  const matchingCustomers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return customers.slice(0, 4);
    return customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [customers, customerQuery]);

  const handleSelectExistingCustomer = (c: Customer) => {
    setSelectedCustomerId(c.id);
    setCustomerName(c.name);
    setCustomerPhone(c.phone);
    setCustomerQuery('');
    setFormError('');
  };

  const handleClearSelectedCustomer = () => {
    setSelectedCustomerId(null);
    setCustomerName('');
    setCustomerPhone('');
  };

  // Toggle or add service card
  const handleToggleService = (srv: ServicePreset) => {
    setFormError('');
    setCartItems((prev) => {
      const existing = prev.find((item) => item.service.id === srv.id);
      if (existing) {
        // If there are multiple items, remove it; if it's the only one, keep it or increment
        if (prev.length > 1) {
          return prev.filter((item) => item.service.id !== srv.id);
        }
        return prev;
      }
      const defaultQty = srv.unit === 'kg' ? 2 : 1;
      return [
        ...prev,
        { service: srv, qtyInput: defaultQty.toString(), qty: defaultQty },
      ];
    });
  };

  const handleQtyChange = (serviceId: string, raw: string) => {
    // Allow numbers, dot, or comma
    const cleaned = raw.replace(/[^0-9.,]/g, '');
    const normalized = cleaned.replace(',', '.');
    const parsed = parseFloat(normalized);
    setCartItems((prev) =>
      prev.map((item) =>
        item.service.id === serviceId
          ? {
              ...item,
              qtyInput: cleaned,
              qty: !isNaN(parsed) && parsed >= 0 ? parsed : 0,
            }
          : item
      )
    );
    setFormError('');
  };

  const handleStepQty = (serviceId: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.service.id !== serviceId) return item;
        const step = item.service.unit === 'kg' ? 0.5 : 1;
        const nextQty = Math.max(
          item.service.unit === 'kg' ? 0.5 : 1,
          Math.round((item.qty + delta * step) * 100) / 100
        );
        return {
          ...item,
          qty: nextQty,
          qtyInput: nextQty.toString(),
        };
      })
    );
    setFormError('');
  };

  const handleRemoveCartItem = (serviceId: string) => {
    setCartItems((prev) => prev.filter((item) => item.service.id !== serviceId));
  };

  // Keep service prices synced if updated in settings
  const syncedCartItems = useMemo(() => {
    return cartItems.map((item) => {
      const latest = services.find((s) => s.id === item.service.id) || item.service;
      return {
        ...item,
        service: latest,
        subtotal: Math.round(latest.price * item.qty),
      };
    });
  }, [cartItems, services]);

  const totalTagihan = useMemo(() => {
    return syncedCartItems.reduce((sum, item) => sum + item.subtotal, 0);
  }, [syncedCartItems]);

  const parsedDp = useMemo(() => {
    const digits = dpInput.replace(/\D/g, '');
    const val = digits ? parseInt(digits, 10) : 0;
    return Math.min(val, totalTagihan);
  }, [dpInput, totalTagihan]);

  const sisaTagihan = useMemo(() => {
    if (paymentStatus === 'lunas') return 0;
    if (paymentStatus === 'belum_lunas') return totalTagihan;
    return Math.max(0, totalTagihan - parsedDp);
  }, [paymentStatus, totalTagihan, parsedDp]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();

    if (!trimmedName) {
      setFormError('Masukkan nama pelanggan terlebih dahulu.');
      return;
    }
    if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 8) {
      setFormError('Masukkan nomor WhatsApp pelanggan yang valid (contoh: 0812xxxx).');
      return;
    }
    if (syncedCartItems.length === 0) {
      setFormError('Pilih minimal 1 layanan laundry.');
      return;
    }
    const invalidItem = syncedCartItems.find((i) => i.qty <= 0);
    if (invalidItem) {
      setFormError(`Berat/jumlah untuk ${invalidItem.service.name} harus lebih dari 0.`);
      return;
    }
    if (paymentStatus === 'dp' && (parsedDp <= 0 || parsedDp >= totalTagihan)) {
      setFormError('Nominal DP harus lebih dari Rp 0 dan kurang dari total tagihan.');
      return;
    }

    const orderItems: OrderItem[] = syncedCartItems.map((item) => ({
      serviceId: item.service.id,
      serviceName: item.service.name,
      price: item.service.price,
      unit: item.service.unit,
      qty: item.qty,
      subtotal: item.subtotal,
    }));

    onCreateOrder({
      customerName: trimmedName,
      customerPhone: trimmedPhone,
      items: orderItems,
      rackNumber: rackNumber.trim(),
      notes: notes.trim(),
      paymentMethod,
      paymentStatus,
      dpAmount: paymentStatus === 'dp' ? parsedDp : 0,
    });

    // Reset form for next customer
    setSelectedCustomerId(null);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerQuery('');
    setCartItems(
      services.length > 0
        ? [{ service: services[0], qtyInput: '3', qty: 3 }]
        : []
    );
    setRackNumber('');
    setNotes('');
    setPaymentMethod('Tunai');
    setPaymentStatus('lunas');
    setDpInput('');
    setFormError('');
  };

  return (
    <form onSubmit={handleSubmit} className="p-3.5 space-y-4 pb-6">
      {/* LANGKAH 1: PELANGGAN */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-sky-700 text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="text-sm font-bold text-slate-900">Data Pelanggan</h2>
          </div>
          {selectedCustomerId && (
            <button
              type="button"
              onClick={handleClearSelectedCustomer}
              className="text-xs font-semibold text-sky-700 hover:text-sky-900 px-2 py-1 rounded-lg hover:bg-sky-50"
            >
              Ganti Pelanggan
            </button>
          )}
        </div>

        {/* Quick Search Existing Customer */}
        {!selectedCustomerId && (
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={customerQuery}
                onChange={(e) => setCustomerQuery(e.target.value)}
                placeholder="Cari pelanggan lama (nama atau 08xxx)..."
                className="w-full h-11 pl-10 pr-9 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-sky-600 focus:outline-none text-sm text-slate-900 placeholder:text-slate-400"
              />
              {customerQuery && (
                <button
                  type="button"
                  onClick={() => setCustomerQuery('')}
                  aria-label="Hapus pencarian pelanggan"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Tap Suggestions */}
            {matchingCustomers.length > 0 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {matchingCustomers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectExistingCustomer(c)}
                    className="shrink-0 min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-left transition-colors"
                  >
                    <div className="text-xs font-bold text-slate-900 whitespace-nowrap">
                      {c.name}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                      {c.phone}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Customer Name & WhatsApp Inputs */}
        <div className="grid grid-cols-1 gap-2.5 pt-1">
          <div>
            <label
              htmlFor="kasir-cust-name"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Pelanggan
            </label>
            <div className="relative">
              <UserPlus className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="kasir-cust-name"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setSelectedCustomerId(null);
                  setFormError('');
                }}
                placeholder="Contoh: Ibu Dewi Lestari"
                className="w-full h-12 pl-10 pr-3 rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none text-sm font-medium text-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="kasir-cust-phone"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nomor WhatsApp (Format 08xxx)
            </label>
            <input
              id="kasir-cust-phone"
              type="tel"
              inputMode="tel"
              value={customerPhone}
              onChange={(e) => {
                setCustomerPhone(e.target.value);
                setSelectedCustomerId(null);
                setFormError('');
              }}
              placeholder="Contoh: 081234567890"
              className="w-full h-12 px-3.5 rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none text-sm font-medium text-slate-900 tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* LANGKAH 2: LAYANAN & DETAIL */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-sky-700 text-white text-xs font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="text-sm font-bold text-slate-900">Layanan & Detail</h2>
          </div>
          <span className="text-xs text-slate-500">Ketuk untuk pilih / tambah</span>
        </div>

        {/* Service Preset Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          {services.map((srv) => {
            const isSelected = cartItems.some((i) => i.service.id === srv.id);
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => handleToggleService(srv)}
                className={`relative text-left p-3 rounded-xl border-2 min-h-[76px] flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'border-sky-600 bg-sky-50/80 text-slate-900'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <span className="text-xs font-bold leading-snug">{srv.name}</span>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-sky-700 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-sky-800 tabular-nums">
                  {formatRupiah(srv.price)}
                  <span className="font-normal text-slate-500">/{srv.unit}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Items Weight/Qty Steppers */}
        {syncedCartItems.length > 0 && (
          <div className="space-y-2.5 pt-1">
            {syncedCartItems.map((item) => (
              <div
                key={item.service.id}
                className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {item.service.name}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {formatRupiah(item.service.price)} / {item.service.unit} · Subtotal:{' '}
                      <span className="font-bold text-slate-900">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  </div>
                  {syncedCartItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCartItem(item.service.id)}
                      aria-label={`Hapus ${item.service.name}`}
                      className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Big Touch Stepper + Decimal Input */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepQty(item.service.id, -1)}
                    aria-label="Kurangi jumlah"
                    className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 active:bg-slate-200 flex items-center justify-center text-slate-800 shrink-0"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={item.qtyInput}
                      onChange={(e) => handleQtyChange(item.service.id, e.target.value)}
                      aria-label={`Jumlah ${item.service.unit}`}
                      className="w-full h-12 px-3 pr-12 rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none text-center text-base font-bold text-slate-900 tabular-nums"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                      {item.service.unit}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStepQty(item.service.id, 1)}
                    aria-label="Tambah jumlah"
                    className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 active:bg-slate-200 flex items-center justify-center text-slate-800 shrink-0"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Rack Number & Notes */}
        <div className="space-y-2.5 pt-1">
          <div>
            <label
              htmlFor="kasir-rack"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nomor Rak / Keranjang (Opsional)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="kasir-rack"
                type="text"
                value={rackNumber}
                onChange={(e) => setRackNumber(e.target.value)}
                placeholder="Contoh: Rak A-1"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none text-sm text-slate-900"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar mt-1.5">
              {QUICK_RACKS.map((rack) => (
                <button
                  key={rack}
                  type="button"
                  onClick={() => setRackNumber(rack)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    rackNumber === rack
                      ? 'bg-sky-700 text-white border-sky-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {rack}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="kasir-notes"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Catatan Khusus (Opsional)
            </label>
            <div className="relative">
              <StickyNote className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="kasir-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Pisah baju luntur, tanpa pelembut"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none text-sm text-slate-900"
              />
            </div>
          </div>
        </div>
      </section>

      {/* LANGKAH 3: PEMBAYARAN */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-sky-700 text-white text-xs font-bold flex items-center justify-center">
            3
          </span>
          <h2 className="text-sm font-bold text-slate-900">Pembayaran</h2>
        </div>

        {/* Total Readout */}
        <div className="rounded-xl bg-slate-900 text-white p-3.5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-300 font-medium">Total Tagihan</div>
            <div className="text-2xl font-extrabold tracking-tight tabular-nums mt-0.5">
              {formatRupiah(totalTagihan)}
            </div>
          </div>
          {paymentStatus !== 'lunas' && totalTagihan > 0 && (
            <div className="text-right">
              <div className="text-xs text-amber-300 font-medium">Sisa Tagihan</div>
              <div className="text-base font-bold text-amber-300 tabular-nums">
                {formatRupiah(sisaTagihan)}
              </div>
            </div>
          )}
        </div>

        {/* Payment Status */}
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">
            Status Pembayaran
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'lunas' as const, label: 'Lunas' },
              { id: 'dp' as const, label: 'DP / Sebagian' },
              { id: 'belum_lunas' as const, label: 'Bayar Nanti' },
            ].map((st) => {
              const active = paymentStatus === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setPaymentStatus(st.id);
                    setFormError('');
                  }}
                  className={`min-h-[48px] px-2 rounded-xl border-2 text-xs font-bold transition-colors ${
                    active
                      ? st.id === 'lunas'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : st.id === 'dp'
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-rose-600 bg-rose-50 text-rose-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* DP Input */}
        {paymentStatus === 'dp' && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="kasir-dp-input"
                className="text-xs font-bold text-amber-900"
              >
                Nominal DP (Rp)
              </label>
              {totalTagihan > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setDpInput(Math.round(totalTagihan / 2).toString())
                  }
                  className="text-xs font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2.5 py-1 rounded-lg"
                >
                  Isi 50% ({formatRupiah(totalTagihan / 2)})
                </button>
              )}
            </div>
            <input
              id="kasir-dp-input"
              type="number"
              inputMode="numeric"
              min={0}
              max={totalTagihan}
              value={dpInput}
              onChange={(e) => {
                setDpInput(e.target.value);
                setFormError('');
              }}
              placeholder="Contoh: 15000"
              className="w-full h-12 px-3.5 rounded-xl border border-amber-300 bg-white focus:border-amber-600 focus:outline-none text-base font-bold text-slate-900 tabular-nums"
            />
          </div>
        )}

        {/* Payment Method (shown when Lunas or DP) */}
        {paymentStatus !== 'belum_lunas' && (
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Metode Bayar
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Tunai' as const, label: 'Tunai', icon: Banknote },
                { id: 'QRIS' as const, label: 'QRIS', icon: QrCode },
                { id: 'Transfer' as const, label: 'Transfer', icon: Building2 },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`min-h-[48px] rounded-xl border-2 flex items-center justify-center gap-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-sky-600 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Error Alert */}
        {formError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs font-semibold text-rose-800"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {/* Submit CTA */}
        <button
          type="submit"
          className="w-full min-h-[54px] rounded-xl bg-sky-700 hover:bg-sky-800 active:bg-sky-900 text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <Receipt className="w-5 h-5 shrink-0" />
          <span>Simpan & Buat Nota</span>
        </button>
      </section>
    </form>
  );
};
