import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  PackageCheck,
  WashingMachine,
  Shirt,
  ClipboardCheck,
  MapPin,
  Store,
  MessageCircle,
  AlertTriangle,
  ArrowLeft,
  Receipt,
} from 'lucide-react';
import { LaundryStatus, Order, Outlet } from '../types';
import {
  formatRupiah,
  formatQty,
  formatTanggalJam,
  normalizePhoneToWA,
  getStatusLabel,
} from '../utils/format';

interface CustomerTrackingPageProps {
  orders: Order[];
  outlets: Outlet[];
  initialNotaCode?: string;
  onExitToPos: () => void;
}

const TIMELINE_STEPS: {
  status: LaundryStatus;
  title: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    status: 'antrean',
    title: 'Antrean Masuk',
    description: 'Cucian telah diterima, ditimbang, dan masuk antrean outlet.',
    icon: ClipboardCheck,
  },
  {
    status: 'dicuci',
    title: 'Sedang Dicuci',
    description: 'Cucian sedang diproses dengan deterjen & pewangi pilihan.',
    icon: WashingMachine,
  },
  {
    status: 'disetrika',
    title: 'Sedang Disetrika',
    description: 'Pakaian sedang disetrika uap, dilipat rapi, dan dikemas.',
    icon: Shirt,
  },
  {
    status: 'siap_diambil',
    title: 'Siap Diambil',
    description: 'Cucian sudah selesai dan siap diambil di rak outlet.',
    icon: PackageCheck,
  },
  {
    status: 'selesai',
    title: 'Sudah Diambil',
    description: 'Pesanan selesai dan telah diserahkan kepada pelanggan.',
    icon: Sparkles,
  },
];

export const CustomerTrackingPage: React.FC<CustomerTrackingPageProps> = ({
  orders,
  outlets,
  initialNotaCode = '',
  onExitToPos,
}) => {
  const [inputCode, setInputCode] = useState(initialNotaCode);
  const [searchedCode, setSearchedCode] = useState(initialNotaCode.trim());

  useEffect(() => {
    if (initialNotaCode) {
      setInputCode(initialNotaCode);
      setSearchedCode(initialNotaCode.trim());
    }
  }, [initialNotaCode]);

  const sampleCodes = useMemo(() => {
    return orders.slice(0, 4).map((o) => o.id);
  }, [orders]);

  const matchedOrder = useMemo(() => {
    const clean = searchedCode.trim().toLowerCase();
    if (!clean) return null;
    return orders.find((o) => o.id.toLowerCase() === clean) || null;
  }, [orders, searchedCode]);

  const matchedOutlet = useMemo(() => {
    if (!matchedOrder) return null;
    return outlets.find((out) => out.id === matchedOrder.outletId) || outlets[0];
  }, [matchedOrder, outlets]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchedCode(inputCode.trim());
  };

  const handlePickSample = (code: string) => {
    setInputCode(code);
    setSearchedCode(code);
  };

  const currentStepIndex = matchedOrder
    ? TIMELINE_STEPS.findIndex((s) => s.status === matchedOrder.laundryStatus)
    : -1;

  const remaining = matchedOrder
    ? Math.max(0, matchedOrder.total - matchedOrder.paidAmount)
    : 0;

  const outletWaUrl = useMemo(() => {
    if (!matchedOrder || !matchedOutlet) return '';
    const phone = normalizePhoneToWA(matchedOutlet.phone);
    if (!phone) return '';
    const text = `Halo ${matchedOutlet.name}, saya ${matchedOrder.customerName} ingin menanyakan progress cucian dengan No. Nota ${matchedOrder.id}. Terima kasih.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }, [matchedOrder, matchedOutlet]);

  return (
    <div className="min-h-screen w-full bg-slate-200/70 flex justify-center items-start md:py-4">
      <div className="w-full max-w-[460px] min-h-screen md:min-h-[calc(100vh-2rem)] bg-slate-50 md:rounded-3xl md:border md:border-slate-300 md:shadow-xl flex flex-col overflow-x-clip">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-700 text-white flex items-center justify-center shrink-0">
              <WashingMachine className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-slate-900 truncate">
                BersihKilat Laundry
              </div>
              <div className="text-[11px] font-medium text-slate-500 truncate">
                Portal Lacak Cucian Pelanggan
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitToPos}
            className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Mode Kasir</span>
          </button>
        </header>

        <main className="flex-1 p-3.5 space-y-4 pb-8">
          {/* Search Card */}
          <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5">
            <div className="space-y-1">
              <h1 className="text-lg font-extrabold text-slate-900 leading-snug text-balance">
                Cek Progress Cucian Anda
              </h1>
              <p className="text-xs text-slate-600 leading-relaxed">
                Masukkan kode nota yang tertera pada struk atau pesan WhatsApp untuk melihat status pengerjaan terbaru.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: LDR-1001"
                  aria-label="Kode nota cucian"
                  className="w-full h-12 pl-10 pr-10 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-sky-600 focus:outline-none text-base font-mono font-bold tracking-wide text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400"
                />
                {inputCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputCode('');
                      setSearchedCode('');
                    }}
                    aria-label="Hapus kode nota"
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-sky-700 hover:bg-sky-800 active:bg-sky-900 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>Cek Status Cucian</span>
              </button>
            </form>

            {/* Quick Sample Nota Buttons for Demo */}
            {sampleCodes.length > 0 && (
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-500">
                  Coba kode nota demo:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {sampleCodes.map((code) => {
                    const active =
                      searchedCode.toLowerCase() === code.toLowerCase();
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => handlePickSample(code)}
                        className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-sky-700 text-white border-sky-700'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {code}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Empty Initial Prompt */}
          {!searchedCode && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center mx-auto">
                <Receipt className="w-6 h-6" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">
                Pantau Cucian Secara Real-Time
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
                Anda dapat mengecek apakah cucian masih dalam proses pencucian, sedang disetrika, atau sudah siap diambil di rak outlet.
              </p>
            </section>
          )}

          {/* Not Found State */}
          {searchedCode && !matchedOrder && (
            <section
              role="status"
              className="bg-white rounded-2xl border border-rose-200 p-6 text-center space-y-2.5"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Kode Nota Tidak Ditemukan
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Nota dengan kode{' '}
                <span className="font-mono font-bold text-slate-900">
                  {searchedCode}
                </span>{' '}
                tidak ditemukan. Pastikan penulisan kode sesuai dengan struk Anda atau coba salah satu kode contoh di atas.
              </p>
            </section>
          )}

          {/* Matched Order Tracking View */}
          {matchedOrder && matchedOutlet && (
            <div className="space-y-4">
              {/* Highlight Status Card */}
              <section className="bg-slate-900 text-white rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-300 font-medium">
                      Nota <span className="font-mono font-bold text-white">{matchedOrder.id}</span> ·{' '}
                      {matchedOutlet.name}
                    </div>
                    <h2 className="text-lg font-extrabold mt-0.5 truncate">
                      {matchedOrder.customerName}
                    </h2>
                  </div>

                  {matchedOrder.rackNumber && (
                    <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-bold">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{matchedOrder.rackNumber}</span>
                    </span>
                  )}
                </div>

                <div className="rounded-xl bg-white/10 px-3.5 py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-300">
                      Status Saat Ini
                    </div>
                    <div className="text-base font-extrabold text-white mt-0.5">
                      {getStatusLabel(matchedOrder.laundryStatus)}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-[11px] text-slate-300">
                      Estimasi Selesai
                    </div>
                    <div className="text-xs font-bold text-emerald-300 mt-0.5">
                      {formatTanggalJam(matchedOrder.estimatedDoneAt)}
                    </div>
                  </div>
                </div>

                {matchedOrder.laundryStatus === 'siap_diambil' && (
                  <div className="rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 shrink-0" />
                    <span>
                      Cucian Anda sudah selesai dan siap diambil
                      {matchedOrder.rackNumber
                        ? ` di ${matchedOrder.rackNumber}`
                        : ' di outlet'}
                      !
                    </span>
                  </div>
                )}
              </section>

              {/* 5-Step Progress Timeline */}
              <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Tahapan Pengerjaan
                </h3>

                <div className="space-y-0">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const isCompleted = idx < currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    const isLast = idx === TIMELINE_STEPS.length - 1;

                    return (
                      <div key={step.status} className="flex gap-3">
                        {/* Vertical Connector + Node */}
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                              isCompleted
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : isCurrent
                                  ? 'bg-sky-700 border-sky-700 text-white ring-4 ring-sky-100'
                                  : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <Icon className="w-4 h-4" />
                            )}
                          </div>
                          {!isLast && (
                            <div
                              className={`w-0.5 flex-1 min-h-[24px] my-1 ${
                                isCompleted ? 'bg-emerald-500' : 'bg-slate-200'
                              }`}
                            />
                          )}
                        </div>

                        {/* Step Text */}
                        <div className={`pb-4 min-w-0 ${isLast ? 'pb-0' : ''}`}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-sm font-bold ${
                                isCurrent
                                  ? 'text-sky-800'
                                  : isCompleted
                                    ? 'text-slate-900'
                                    : 'text-slate-400'
                              }`}
                            >
                              {step.title}
                            </span>
                            {isCurrent && (
                              <span className="text-[11px] font-bold text-sky-700">
                                · Tahap Sekarang
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs mt-0.5 leading-snug ${
                              isCurrent || isCompleted
                                ? 'text-slate-600'
                                : 'text-slate-400'
                            }`}
                          >
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Rincian Layanan & Status Pembayaran */}
              <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Rincian Cucian & Tagihan
                  </h3>
                  {matchedOrder.paymentStatus === 'lunas' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      LUNAS
                    </span>
                  ) : matchedOrder.paymentStatus === 'dp' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-extrabold tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      DP · Kurang {formatRupiah(remaining)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-extrabold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      BELUM LUNAS
                    </span>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2 text-xs">
                  {matchedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {item.serviceName}
                        </div>
                        <div className="text-slate-500 tabular-nums">
                          {formatQty(item.qty, item.unit)} ×{' '}
                          {formatRupiah(item.price)}
                        </div>
                      </div>
                      <div className="font-bold text-slate-900 tabular-nums shrink-0">
                        {formatRupiah(item.subtotal)}
                      </div>
                    </div>
                  ))}
                  {matchedOrder.notes && (
                    <div className="pt-2 border-t border-slate-200 text-slate-600">
                      Catatan: <span className="italic">{matchedOrder.notes}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-xs tabular-nums pt-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Tanggal Masuk</span>
                    <span>{formatTanggalJam(matchedOrder.createdAt)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total Tagihan</span>
                    <span className="font-bold text-slate-900">
                      {formatRupiah(matchedOrder.total)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Sudah Dibayar ({matchedOrder.paymentMethod})</span>
                    <span>{formatRupiah(matchedOrder.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                    <span>Sisa Tagihan</span>
                    <span
                      className={
                        remaining > 0 ? 'text-rose-700' : 'text-emerald-700'
                      }
                    >
                      {formatRupiah(remaining)}
                    </span>
                  </div>
                </div>
              </section>

              {/* Outlet Info & WhatsApp Contact */}
              <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Store className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">
                      {matchedOutlet.name}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {matchedOutlet.address}
                    </div>
                  </div>
                </div>

                {outletWaUrl && (
                  <a
                    href={outletWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Hubungi Outlet via WhatsApp</span>
                  </a>
                )}
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
