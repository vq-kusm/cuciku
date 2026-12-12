/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ActivityLog,
  AppState,
  Customer,
  Expense,
  LaundryStatus,
  Order,
  PaymentMethod,
  ServicePreset,
  TabId,
} from './types';
import { createInitialSeedData } from './data/seedData';
import { formatRupiah, getStatusLabel } from './utils/format';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { KasirTab, CreateOrderPayload } from './components/KasirTab';
import { PesananTab } from './components/PesananTab';
import { LaporanTab } from './components/LaporanTab';
import { PengaturanTab } from './components/PengaturanTab';
import { ReceiptModal } from './components/ReceiptModal';
import { PinModal } from './components/PinModal';
import { PaymentSettleModal } from './components/PaymentSettleModal';
import { Toast, ToastMessage } from './components/Toast';
import { CustomerTrackingPage } from './components/CustomerTrackingPage';

const STORAGE_KEY = 'bersihkilat_pos_state_v1';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (
        parsed &&
        Array.isArray(parsed.outlets) &&
        parsed.outlets.length > 0 &&
        Array.isArray(parsed.services) &&
        Array.isArray(parsed.orders)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data if storage is unavailable or corrupted
  }
  return createInitialSeedData();
}

function getInitialTrackingFromUrl(): { active: boolean; nota: string } {
  if (typeof window === 'undefined') return { active: false, nota: '' };
  const params = new URLSearchParams(window.location.search);
  const nota = params.get('nota')?.trim() || '';
  const cek = params.get('cek') || params.get('lacak');
  if (nota || cek) {
    return { active: true, nota: nota.toUpperCase() };
  }
  return { active: false, nota: '' };
}

export default function App() {
  const initialTracking = useMemo(() => getInitialTrackingFromUrl(), []);
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<TabId>('kasir');
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState(false);
  const [isTrackingView, setIsTrackingView] = useState(initialTracking.active);
  const [trackingInitialNota, setTrackingInitialNota] = useState(
    initialTracking.nota
  );

  // Modals
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [settleOrder, setSettleOrder] = useState<Order | null>(null);
  const [pinModalConfig, setPinModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onSuccess: () => void;
  } | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'success') => {
      const id = Date.now();
      setToast({ id, text, variant });
      setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3200);
    },
    []
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync browser back/forward navigation with tracking query params
  useEffect(() => {
    const handlePopState = () => {
      const next = getInitialTrackingFromUrl();
      setIsTrackingView(next.active);
      setTrackingInitialNota(next.nota);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openTrackingPage = useCallback((notaCode = '') => {
    setReceiptOrder(null);
    setTrackingInitialNota(notaCode);
    setIsTrackingView(true);
    try {
      const url = new URL(window.location.href);
      if (notaCode) {
        url.searchParams.set('nota', notaCode);
        url.searchParams.delete('cek');
      } else {
        url.searchParams.set('cek', '1');
        url.searchParams.delete('nota');
      }
      window.history.pushState({}, '', url.toString());
    } catch {
      // Ignore history API issues
    }
  }, []);

  const exitTrackingPage = useCallback(() => {
    setIsTrackingView(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('nota');
      url.searchParams.delete('cek');
      url.searchParams.delete('lacak');
      window.history.pushState({}, '', url.toString());
    } catch {
      // Ignore history API issues
    }
  }, []);

  const handleCopyTrackingLink = useCallback(
    async (url: string) => {
      try {
        await navigator.clipboard.writeText(url);
        showToast('Link lacak cucian berhasil disalin');
      } catch {
        showToast('Salin link gagal. Bagikan kode nota ke pelanggan.', 'error');
      }
    },
    [showToast]
  );

  const activeOutlet = useMemo(
    () =>
      state.outlets.find((o) => o.id === state.activeOutletId) ||
      state.outlets[0],
    [state.outlets, state.activeOutletId]
  );

  const unpaidCountForActiveOutlet = useMemo(
    () =>
      state.orders.filter(
        (o) => o.outletId === activeOutlet.id && o.paymentStatus !== 'lunas'
      ).length,
    [state.orders, activeOutlet.id]
  );

  const openPinPrompt = useCallback(
    (title: string, description: string, onSuccess: () => void) => {
      setPinModalConfig({
        isOpen: true,
        title,
        description,
        onSuccess: () => {
          setPinModalConfig(null);
          onSuccess();
        },
      });
    },
    []
  );

  const handleToggleOwnerMode = () => {
    if (isOwnerUnlocked) {
      setIsOwnerUnlocked(false);
      showToast('Mode Owner dikunci. Kembali ke Mode Kasir.');
    } else {
      openPinPrompt(
        'Aktifkan Mode Owner',
        'Masukkan PIN Owner 4 digit untuk membuka akses laporan dan pengaturan.',
        () => {
          setIsOwnerUnlocked(true);
          showToast('Mode Owner berhasil dibuka.');
        }
      );
    }
  };

  const handleSelectOutlet = (outletId: string) => {
    const target = state.outlets.find((o) => o.id === outletId);
    setState((prev) => ({ ...prev, activeOutletId: outletId }));
    if (target) {
      showToast(`Beralih ke ${target.name}`);
    }
  };

  // Create New Order (Kasir Tab)
  const handleCreateOrder = (payload: CreateOrderPayload) => {
    const now = new Date();
    const nowIso = now.toISOString();
    const total = payload.items.reduce((sum, item) => sum + item.subtotal, 0);

    const paidAmount =
      payload.paymentStatus === 'lunas'
        ? total
        : payload.paymentStatus === 'dp'
          ? payload.dpAmount
          : 0;

    // Calculate estimated completion based on longest service item
    const maxHours = payload.items.reduce((max, item) => {
      const srv = state.services.find((s) => s.id === item.serviceId);
      return Math.max(max, srv?.estimatedHours || 24);
    }, 6);
    const estDoneIso = new Date(
      now.getTime() + maxHours * 60 * 60 * 1000
    ).toISOString();

    const notaId = `LDR-${state.nextNotaSeq}`;

    // Find or create customer
    const normalizedPhone = payload.customerPhone.replace(/\D/g, '');
    const existingCust = state.customers.find(
      (c) =>
        c.phone.replace(/\D/g, '') === normalizedPhone ||
        c.name.toLowerCase() === payload.customerName.toLowerCase()
    );
    const customerId = existingCust?.id || `cust-${Date.now()}`;

    const updatedCustomer: Customer = {
      id: customerId,
      name: payload.customerName,
      phone: payload.customerPhone,
      lastOrderAt: nowIso,
    };

    const newOrder: Order = {
      id: notaId,
      outletId: activeOutlet.id,
      customerId,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      items: payload.items,
      rackNumber: payload.rackNumber,
      notes: payload.notes,
      total,
      paidAmount,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentStatus,
      payments:
        paidAmount > 0
          ? [{ amount: paidAmount, method: payload.paymentMethod, paidAt: nowIso }]
          : [],
      laundryStatus: 'antrean',
      createdAt: nowIso,
      estimatedDoneAt: estDoneIso,
    };

    setState((prev) => ({
      ...prev,
      nextNotaSeq: prev.nextNotaSeq + 1,
      orders: [newOrder, ...prev.orders],
      customers: existingCust
        ? prev.customers.map((c) => (c.id === customerId ? updatedCustomer : c))
        : [updatedCustomer, ...prev.customers],
    }));

    setReceiptOrder(newOrder);
    showToast(`Nota ${notaId} berhasil disimpan`);
  };

  // Advance Laundry Status
  const handleAdvanceStatus = (orderId: string, nextStatus: LaundryStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, laundryStatus: nextStatus } : o
      ),
    }));
    showToast(`Status cucian ${orderId} diubah ke "${getStatusLabel(nextStatus)}"`);
  };

  // Settle Payment ("Lunasi")
  const handleConfirmSettleOrder = (order: Order, method: PaymentMethod) => {
    const remaining = Math.max(0, order.total - order.paidAmount);
    const nowIso = new Date().toISOString();

    const logEntry: ActivityLog = {
      id: `log-${Date.now()}`,
      outletId: activeOutlet.id,
      outletName: activeOutlet.name,
      type: 'pelunasan',
      title: 'Pelunasan Transaksi',
      detail: `Nota ${order.id} (${order.customerName}) dilunasi ${formatRupiah(remaining)} via ${method}`,
      actor: isOwnerUnlocked ? 'Owner' : 'Kasir',
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === order.id
          ? {
              ...o,
              paidAmount: o.total,
              paymentStatus: 'lunas',
              paymentMethod: method,
              payments: [
                ...o.payments,
                { amount: remaining, method, paidAt: nowIso },
              ],
            }
          : o
      ),
      logs: [logEntry, ...prev.logs],
    }));

    setSettleOrder(null);
    showToast(`Nota ${order.id} berhasil dilunasi`);
  };

  // Cancel / Delete Order (Always protected by 4-digit Owner PIN)
  const handleRequestDeleteOrder = (order: Order) => {
    openPinPrompt(
      `Batalkan Nota ${order.id}?`,
      `Tindakan ini akan menghapus nota atas nama ${order.customerName} (${formatRupiah(order.total)}) dan tercatat di Log Aktivitas.`,
      () => {
        const nowIso = new Date().toISOString();
        const logEntry: ActivityLog = {
          id: `log-${Date.now()}`,
          outletId: activeOutlet.id,
          outletName: activeOutlet.name,
          type: 'pembatalan',
          title: 'Pembatalan / Hapus Nota',
          detail: `Nota ${order.id} (${order.customerName}, ${formatRupiah(order.total)}) dibatalkan & dihapus`,
          actor: 'Owner',
          createdAt: nowIso,
        };

        setState((prev) => ({
          ...prev,
          orders: prev.orders.filter((o) => o.id !== order.id),
          logs: [logEntry, ...prev.logs],
        }));

        showToast(`Nota ${order.id} dibatalkan dan dicatat di Log Aktivitas`);
      }
    );
  };

  // Add Expense (Laporan Tab)
  const handleAddExpense = (title: string, amount: number) => {
    const nowIso = new Date().toISOString();
    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      outletId: activeOutlet.id,
      title,
      amount,
      createdAt: nowIso,
    };

    const logEntry: ActivityLog = {
      id: `log-${Date.now() + 1}`,
      outletId: activeOutlet.id,
      outletName: activeOutlet.name,
      type: 'pengeluaran',
      title: 'Catat Pengeluaran',
      detail: `${title} sebesar ${formatRupiah(amount)}`,
      actor: 'Owner',
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      expenses: [newExpense, ...prev.expenses],
      logs: [logEntry, ...prev.logs],
    }));

    showToast('Pengeluaran operasional berhasil dicatat');
  };

  // Settings: PIN Guard helper
  const handleRequirePinThen = (action: () => void, reason: string) => {
    if (isOwnerUnlocked) {
      action();
    } else {
      openPinPrompt('Verifikasi PIN Owner', reason, () => {
        setIsOwnerUnlocked(true);
        action();
      });
    }
  };

  // Settings: Add Service
  const handleAddService = (serviceData: Omit<ServicePreset, 'id'>) => {
    const nowIso = new Date().toISOString();
    const newService: ServicePreset = {
      ...serviceData,
      id: `srv-${Date.now()}`,
    };

    const logEntry: ActivityLog = {
      id: `log-${Date.now()}`,
      outletId: activeOutlet.id,
      outletName: activeOutlet.name,
      type: 'ubah_harga',
      title: 'Tambah Layanan Baru',
      detail: `Menambahkan layanan ${newService.name} (${formatRupiah(newService.price)}/${newService.unit})`,
      actor: 'Owner',
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      services: [...prev.services, newService],
      logs: [logEntry, ...prev.logs],
    }));

    showToast(`Layanan "${newService.name}" ditambahkan`);
  };

  // Settings: Update Service
  const handleUpdateService = (updated: ServicePreset) => {
    const nowIso = new Date().toISOString();
    const old = state.services.find((s) => s.id === updated.id);
    const logEntry: ActivityLog = {
      id: `log-${Date.now()}`,
      outletId: activeOutlet.id,
      outletName: activeOutlet.name,
      type: 'ubah_harga',
      title: 'Perubahan Harga Layanan',
      detail: old
        ? `${updated.name}: ${formatRupiah(old.price)}/${old.unit} -> ${formatRupiah(updated.price)}/${updated.unit}`
        : `Memperbarui layanan ${updated.name} (${formatRupiah(updated.price)}/${updated.unit})`,
      actor: 'Owner',
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === updated.id ? updated : s)),
      logs: [logEntry, ...prev.logs],
    }));

    showToast(`Tarif "${updated.name}" diperbarui`);
  };

  // Settings: Change Owner PIN
  const handleChangePin = (newPin: string) => {
    const nowIso = new Date().toISOString();
    const logEntry: ActivityLog = {
      id: `log-${Date.now()}`,
      outletId: activeOutlet.id,
      outletName: activeOutlet.name,
      type: 'ubah_pin',
      title: 'Perubahan PIN Owner',
      detail: 'PIN keamanan Owner berhasil diperbarui.',
      actor: 'Owner',
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      ownerPin: newPin,
      logs: [logEntry, ...prev.logs],
    }));

    showToast('PIN Owner berhasil diubah');
  };

  // Settings: Reset Demo Data
  const handleResetDemoData = () => {
    const fresh = createInitialSeedData();
    setState(fresh);
    setIsOwnerUnlocked(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    showToast('Data demo berhasil dikembalikan ke kondisi awal');
  };

  if (isTrackingView) {
    return (
      <>
        <CustomerTrackingPage
          orders={state.orders}
          outlets={state.outlets}
          initialNotaCode={trackingInitialNota}
          onExitToPos={exitTrackingPage}
        />
        <Toast toast={toast} />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-200/70 flex justify-center items-start md:py-4">
      {/* Mobile-First Android App Container (Full screen on mobile, centered frame on desktop) */}
      <div className="w-full max-w-[460px] min-h-screen md:min-h-[calc(100vh-2rem)] md:max-h-[920px] bg-slate-50 md:rounded-3xl md:border md:border-slate-300 md:shadow-xl flex flex-col relative overflow-x-clip">
        <Header
          outlets={state.outlets}
          activeOutlet={activeOutlet}
          onSelectOutlet={handleSelectOutlet}
          isOwnerUnlocked={isOwnerUnlocked}
          onToggleOwnerMode={handleToggleOwnerMode}
          onOpenTrackingPage={() => openTrackingPage()}
        />

        <main className="flex-1 overflow-y-auto">
          {activeTab === 'kasir' && (
            <KasirTab
              services={state.services}
              customers={state.customers}
              onCreateOrder={handleCreateOrder}
            />
          )}

          {activeTab === 'pesanan' && (
            <PesananTab
              orders={state.orders}
              activeOutlet={activeOutlet}
              onAdvanceStatus={handleAdvanceStatus}
              onOpenSettleModal={(order) => setSettleOrder(order)}
              onOpenReceipt={(order) => setReceiptOrder(order)}
              onRequestDeleteOrder={handleRequestDeleteOrder}
            />
          )}

          {activeTab === 'laporan' && (
            <LaporanTab
              isOwnerUnlocked={isOwnerUnlocked}
              onRequestUnlock={() =>
                openPinPrompt(
                  'Buka Dashboard Laporan',
                  'Masukkan PIN Owner 4 digit untuk melihat omzet dan log anti-fraud.',
                  () => {
                    setIsOwnerUnlocked(true);
                    showToast('Mode Owner terbuka');
                  }
                )
              }
              onLockOwner={() => {
                setIsOwnerUnlocked(false);
                showToast('Mode Owner dikunci');
              }}
              activeOutlet={activeOutlet}
              orders={state.orders}
              expenses={state.expenses}
              logs={state.logs}
              onAddExpense={handleAddExpense}
            />
          )}

          {activeTab === 'pengaturan' && (
            <PengaturanTab
              services={state.services}
              ownerPin={state.ownerPin}
              isOwnerUnlocked={isOwnerUnlocked}
              onRequirePinThen={handleRequirePinThen}
              onAddService={handleAddService}
              onUpdateService={handleUpdateService}
              onChangePin={handleChangePin}
              onResetDemoData={handleResetDemoData}
              onOpenTrackingPage={() => openTrackingPage()}
              onCopyPortalLink={handleCopyTrackingLink}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          unpaidCount={unpaidCountForActiveOutlet}
        />
      </div>

      {/* Modals & Toast */}
      <ReceiptModal
        order={receiptOrder}
        outlet={
          state.outlets.find((o) => o.id === receiptOrder?.outletId) ||
          activeOutlet
        }
        onClose={() => setReceiptOrder(null)}
        onPrintBluetooth={(orderId) =>
          showToast(
            `Struk ${orderId} berhasil dikirim ke printer thermal 58mm`,
            'printer'
          )
        }
        onOpenTrackingPage={(orderId) => openTrackingPage(orderId)}
        onCopyTrackingLink={handleCopyTrackingLink}
      />

      <PaymentSettleModal
        order={settleOrder}
        onConfirm={handleConfirmSettleOrder}
        onClose={() => setSettleOrder(null)}
      />

      <PinModal
        isOpen={Boolean(pinModalConfig?.isOpen)}
        title={pinModalConfig?.title || ''}
        description={pinModalConfig?.description || ''}
        correctPin={state.ownerPin}
        onSuccess={() => pinModalConfig?.onSuccess()}
        onClose={() => setPinModalConfig(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}
