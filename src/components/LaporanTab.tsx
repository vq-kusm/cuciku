import React, { useState, useMemo } from 'react';
import {
  Lock,
  Unlock,
  Plus,
  ShieldAlert,
  TrendingUp,
  Wallet,
  AlertCircle,
  Receipt,
} from 'lucide-react';
import { ActivityLog, Expense, Order, Outlet } from '../types';
import {
  formatRupiah,
  formatJam,
  formatTanggalSingkat,
  isSameDay,
} from '../utils/format';

interface LaporanTabProps {
  isOwnerUnlocked: boolean;
  onRequestUnlock: () => void;
  onLockOwner: () => void;
  activeOutlet: Outlet;
  orders: Order[];
  expenses: Expense[];
  logs: ActivityLog[];
  onAddExpense: (title: string, amount: number) => void;
}

const EXPENSE_PRESETS = ['Beli Deterjen', 'Gas LPG', 'Plastik Packing', 'Pewangi Laundry'];

export const LaporanTab: React.FC<LaporanTabProps> = ({
  isOwnerUnlocked,
  onRequestUnlock,
  onLockOwner,
  activeOutlet,
  orders,
  expenses,
  logs,
  onAddExpense,
}) => {
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseError, setExpenseError] = useState('');
  const [logScope, setLogScope] = useState<'outlet' | 'semua'>('outlet');

  const today = new Date();

  const metrics = useMemo(() => {
    const outletOrders = orders.filter((o) => o.outletId === activeOutlet.id);

    // Omzet Hari Ini (Total nilai nota baru hari ini)
    const omzetHariIni = outletOrders
      .filter((o) => isSameDay(o.createdAt, today))
      .reduce((sum, o) => sum + o.total, 0);

    // Rincian Uang Masuk Hari Ini (dari payments yang diterima hari ini, termasuk pelunasan)
    let uangMasukTunai = 0;
    let uangMasukQrisTransfer = 0;

    outletOrders.forEach((o) => {
      o.payments.forEach((p) => {
        if (isSameDay(p.paidAt, today)) {
          if (p.method === 'Tunai') {
            uangMasukTunai += p.amount;
          } else {
            uangMasukQrisTransfer += p.amount;
          }
        }
      });
    });

    const totalUangMasukHariIni = uangMasukTunai + uangMasukQrisTransfer;

    // Total Piutang (Semua nota belum lunas / DP di outlet ini)
    const totalPiutang = outletOrders
      .filter((o) => o.paymentStatus !== 'lunas')
      .reduce((sum, o) => sum + Math.max(0, o.total - o.paidAmount), 0);

    // Pengeluaran Hari Ini
    const todayExpenses = expenses.filter(
      (e) => e.outletId === activeOutlet.id && isSameDay(e.createdAt, today)
    );
    const totalPengeluaran = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Estimasi Laba Bersih (Uang Masuk Hari Ini - Pengeluaran Hari Ini)
    const estimasiLabaBersih = totalUangMasukHariIni - totalPengeluaran;

    return {
      omzetHariIni,
      uangMasukTunai,
      uangMasukQrisTransfer,
      totalUangMasukHariIni,
      totalPiutang,
      totalPengeluaran,
      estimasiLabaBersih,
      todayExpenses,
    };
  }, [orders, expenses, activeOutlet.id]);

  const displayedLogs = useMemo(() => {
    const sorted = [...logs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (logScope === 'outlet') {
      return sorted.filter((l) => l.outletId === activeOutlet.id);
    }
    return sorted;
  }, [logs, logScope, activeOutlet.id]);

  const handleSubmitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const title = expenseTitle.trim();
    const amount = parseInt(expenseAmount.replace(/\D/g, ''), 10);

    if (!title) {
      setExpenseError('Isi keterangan pengeluaran.');
      return;
    }
    if (!amount || amount <= 0) {
      setExpenseError('Nominal pengeluaran harus lebih dari Rp 0.');
      return;
    }

    onAddExpense(title, amount);
    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseError('');
  };

  if (!isOwnerUnlocked) {
    return (
      <div className="p-4 flex flex-col items-center justify-center min-h-[70vh] text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-slate-900">
              Dashboard Owner Terkunci
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Laporan keuangan, pencatatan pengeluaran, dan log aktivitas anti-fraud hanya dapat dibuka dengan PIN Owner 4 digit.
            </p>
          </div>
          <div className="px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-900">
            Petunjuk Demo — PIN default: 1234
          </div>
          <button
            type="button"
            onClick={onRequestUnlock}
            className="w-full min-h-[52px] rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Unlock className="w-4 h-4" />
            <span>Buka dengan PIN Owner</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3.5 space-y-4 pb-6">
      {/* Owner Mode Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-emerald-900">
            Laporan · {activeOutlet.name}
          </div>
          <div className="text-[11px] text-emerald-700">
            Sesi Owner terbuka untuk hari ini
          </div>
        </div>
        <button
          type="button"
          onClick={onLockOwner}
          className="min-h-[40px] px-3 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1.5 shrink-0"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Kunci</span>
        </button>
      </div>

      {/* Estimasi Laba Bersih Highlight */}
      <section className="bg-slate-900 text-white rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">
            Estimasi Laba Bersih Hari Ini
          </span>
          <TrendingUp className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-2xl font-extrabold tabular-nums">
          {formatRupiah(metrics.estimasiLabaBersih)}
        </div>
        <div className="text-[11px] text-slate-400 tabular-nums">
          Uang Masuk ({formatRupiah(metrics.totalUangMasukHariIni)}) − Pengeluaran (
          {formatRupiah(metrics.totalPengeluaran)})
        </div>
      </section>

      {/* 4 Financial Metric Cards */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-1">
          <div className="text-xs font-semibold text-slate-500">Omzet Hari Ini</div>
          <div className="text-lg font-extrabold text-slate-900 tabular-nums">
            {formatRupiah(metrics.omzetHariIni)}
          </div>
          <div className="text-[11px] text-slate-500">Total nilai transaksi</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-1">
          <div className="text-xs font-semibold text-rose-700">
            Total Piutang
          </div>
          <div className="text-lg font-extrabold text-rose-700 tabular-nums">
            {formatRupiah(metrics.totalPiutang)}
          </div>
          <div className="text-[11px] text-slate-500">Nota DP & Belum Lunas</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-1.5 col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Rincian Uang Masuk Hari Ini
            </span>
            <span className="text-xs font-extrabold text-slate-900 tabular-nums">
              {formatRupiah(metrics.totalUangMasukHariIni)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
              <div className="text-[11px] text-slate-500">Tunai (Laci Kasir)</div>
              <div className="text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
                {formatRupiah(metrics.uangMasukTunai)}
              </div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2">
              <div className="text-[11px] text-sky-800">QRIS / Transfer</div>
              <div className="text-sm font-extrabold text-sky-900 tabular-nums mt-0.5">
                {formatRupiah(metrics.uangMasukQrisTransfer)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catat Pengeluaran Operasional */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Catat Pengeluaran Operasional
            </h2>
          </div>
          <span className="text-xs font-bold text-rose-700 tabular-nums">
            {formatRupiah(metrics.totalPengeluaran)}
          </span>
        </div>

        {/* Preset Expense Chips */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {EXPENSE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setExpenseTitle(preset);
                setExpenseError('');
              }}
              className="shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmitExpense} className="space-y-2.5">
          <input
            type="text"
            value={expenseTitle}
            onChange={(e) => {
              setExpenseTitle(e.target.value);
              setExpenseError('');
            }}
            placeholder="Keterangan (misal: Beli Deterjen, Gas LPG)"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none text-sm text-slate-900"
          />
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={expenseAmount}
              onChange={(e) => {
                setExpenseAmount(e.target.value);
                setExpenseError('');
              }}
              placeholder="Nominal (Rp)"
              className="flex-1 h-11 px-3.5 rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none text-sm font-bold text-slate-900 tabular-nums"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Simpan</span>
            </button>
          </div>
          {expenseError && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{expenseError}</span>
            </div>
          )}
        </form>

        {/* List of Today's Expenses */}
        {metrics.todayExpenses.length > 0 && (
          <div className="pt-2 border-t border-slate-100 divide-y divide-slate-100">
            {metrics.todayExpenses.map((exp) => (
              <div
                key={exp.id}
                className="py-2 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">
                    {exp.title}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {formatJam(exp.createdAt)}
                  </div>
                </div>
                <div className="font-bold text-rose-700 tabular-nums shrink-0">
                  -{formatRupiah(exp.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Log Aktivitas (Anti-Fraud) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Log Aktivitas (Anti-Fraud)
            </h2>
          </div>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setLogScope('outlet')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                logScope === 'outlet'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Outlet Ini
            </button>
            <button
              type="button"
              onClick={() => setLogScope('semua')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                logScope === 'semua'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Semua
            </button>
          </div>
        </div>

        {displayedLogs.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500">
            Belum ada catatan aktivitas sensitif.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {displayedLogs.map((log) => {
              const isCancel = log.type === 'pembatalan';
              return (
                <div key={log.id} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        isCancel ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {log.title}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 tabular-nums shrink-0">
                      {formatJam(log.createdAt)} · {formatTanggalSingkat(log.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-snug">
                    {log.detail}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Receipt className="w-3 h-3" />
                    <span>{log.outletName}</span>
                    <span aria-hidden="true">·</span>
                    <span>Oleh {log.actor}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
