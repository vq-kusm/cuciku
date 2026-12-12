import React, { useState } from 'react';
import {
  Tag,
  Plus,
  Pencil,
  KeyRound,
  RotateCcw,
  Lock,
  Check,
  X,
  AlertCircle,
  PackageSearch,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { ServicePreset, ServiceUnit } from '../types';
import { formatRupiah } from '../utils/format';

interface PengaturanTabProps {
  services: ServicePreset[];
  ownerPin: string;
  isOwnerUnlocked: boolean;
  onRequirePinThen: (action: () => void, reason: string) => void;
  onAddService: (service: Omit<ServicePreset, 'id'>) => void;
  onUpdateService: (service: ServicePreset) => void;
  onChangePin: (newPin: string) => void;
  onResetDemoData: () => void;
  onOpenTrackingPage: () => void;
  onCopyPortalLink: (url: string) => void;
}

export const PengaturanTab: React.FC<PengaturanTabProps> = ({
  services,
  ownerPin,
  isOwnerUnlocked,
  onRequirePinThen,
  onAddService,
  onUpdateService,
  onChangePin,
  onResetDemoData,
  onOpenTrackingPage,
  onCopyPortalLink,
}) => {
  // Add / Edit Service State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newUnit, setNewUnit] = useState<ServiceUnit>('kg');
  const [newHours, setNewHours] = useState('24');
  const [serviceError, setServiceError] = useState('');

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editUnit, setEditUnit] = useState<ServiceUnit>('kg');
  const [editHours, setEditHours] = useState('24');

  // Change PIN State
  const [oldPinInput, setOldPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Reset Demo Confirmation
  const [confirmReset, setConfirmReset] = useState(false);

  const handleTriggerAddService = () => {
    onRequirePinThen(() => {
      setShowAddForm(true);
      setEditingServiceId(null);
      setServiceError('');
    }, 'Masukkan PIN Owner untuk menambah layanan baru.');
  };

  const handleTriggerEditService = (srv: ServicePreset) => {
    onRequirePinThen(() => {
      setEditingServiceId(srv.id);
      setEditName(srv.name);
      setEditPrice(srv.price.toString());
      setEditUnit(srv.unit);
      setEditHours(srv.estimatedHours.toString());
      setShowAddForm(false);
      setServiceError('');
    }, `Masukkan PIN Owner untuk mengubah harga "${srv.name}".`);
  };

  const handleSaveNewService = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseInt(newPrice.replace(/\D/g, ''), 10);
    const hoursNum = parseInt(newHours.replace(/\D/g, ''), 10) || 24;
    if (!newName.trim()) {
      setServiceError('Nama layanan wajib diisi.');
      return;
    }
    if (!priceNum || priceNum <= 0) {
      setServiceError('Harga layanan harus lebih dari Rp 0.');
      return;
    }

    onAddService({
      name: newName.trim(),
      price: priceNum,
      unit: newUnit,
      estimatedHours: hoursNum,
    });
    setNewName('');
    setNewPrice('');
    setNewUnit('kg');
    setNewHours('24');
    setShowAddForm(false);
    setServiceError('');
  };

  const handleSaveEditService = (id: string) => {
    const priceNum = parseInt(editPrice.replace(/\D/g, ''), 10);
    const hoursNum = parseInt(editHours.replace(/\D/g, ''), 10) || 24;
    if (!editName.trim() || !priceNum || priceNum <= 0) {
      setServiceError('Nama dan harga layanan harus valid.');
      return;
    }
    onUpdateService({
      id,
      name: editName.trim(),
      price: priceNum,
      unit: editUnit,
      estimatedHours: hoursNum,
    });
    setEditingServiceId(null);
    setServiceError('');
  };

  const handleSubmitChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (oldPinInput !== ownerPin) {
      setPinError('PIN lama tidak sesuai.');
      return;
    }
    if (!/^\d{4}$/.test(newPinInput)) {
      setPinError('PIN baru harus berupa 4 digit angka.');
      return;
    }
    if (newPinInput !== confirmPinInput) {
      setPinError('Konfirmasi PIN baru tidak cocok.');
      return;
    }

    onChangePin(newPinInput);
    setOldPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setPinError('');
  };

  const portalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?cek=1`
      : '?cek=1';

  return (
    <div className="p-3.5 space-y-4 pb-6">
      {/* Halaman Lacak Cucian Pelanggan */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <PackageSearch className="w-4 h-4 text-sky-700" />
          <h2 className="text-sm font-bold text-slate-900">
            Halaman Lacak Cucian Pelanggan
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Pelanggan dapat mengecek status cucian secara mandiri menggunakan kode nota (misal: LDR-1001).
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenTrackingPage}
            className="min-h-[44px] rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 px-3 transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Buka Halaman</span>
          </button>
          <button
            type="button"
            onClick={() => onCopyPortalLink(portalUrl)}
            className="min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 px-3 transition-colors"
          >
            <Copy className="w-4 h-4 shrink-0" />
            <span>Salin Link</span>
          </button>
        </div>
      </section>

      {/* Kelola Daftar Layanan & Harga Preset */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-sky-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Daftar Layanan & Harga Preset
            </h2>
          </div>
          <button
            type="button"
            onClick={handleTriggerAddService}
            className="min-h-[40px] px-3 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            {!isOwnerUnlocked && <Lock className="w-3 h-3" />}
            <Plus className="w-4 h-4" />
            <span>Tambah</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleSaveNewService}
            className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-900">
                Tambah Layanan Baru
              </span>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama layanan (misal: Cuci Sepatu)"
              className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                inputMode="numeric"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Harga Rp"
                className="col-span-1 h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 tabular-nums"
              />
              <select
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as ServiceUnit)}
                className="h-11 px-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
              >
                <option value="kg">per kg</option>
                <option value="pcs">per pcs</option>
              </select>
              <input
                type="number"
                inputMode="numeric"
                value={newHours}
                onChange={(e) => setNewHours(e.target.value)}
                placeholder="Jam"
                title="Estimasi selesai (jam)"
                className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 tabular-nums"
              />
            </div>
            {serviceError && (
              <p className="text-xs font-semibold text-rose-700">{serviceError}</p>
            )}
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold"
            >
              Simpan Layanan Baru
            </button>
          </form>
        )}

        <div className="divide-y divide-slate-100">
          {services.map((srv) => {
            const isEditing = editingServiceId === srv.id;
            if (isEditing) {
              return (
                <div key={srv.id} className="py-3 space-y-2.5">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-sky-400 bg-white text-sm font-semibold text-slate-900"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 tabular-nums"
                    />
                    <select
                      value={editUnit}
                      onChange={(e) => setEditUnit(e.target.value as ServiceUnit)}
                      className="h-11 px-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                    >
                      <option value="kg">per kg</option>
                      <option value="pcs">per pcs</option>
                    </select>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={editHours}
                      onChange={(e) => setEditHours(e.target.value)}
                      className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 tabular-nums"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingServiceId(null)}
                      className="flex-1 min-h-[42px] rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveEditService(srv.id)}
                      className="flex-1 min-h-[42px] rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <Check className="w-4 h-4" />
                      <span>Simpan</span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={srv.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {srv.name}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                    <span className="font-bold text-sky-800">
                      {formatRupiah(srv.price)}
                    </span>{' '}
                    / {srv.unit} · Estimasi {srv.estimatedHours} jam
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTriggerEditService(srv)}
                  className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 shrink-0"
                >
                  {!isOwnerUnlocked && <Lock className="w-3 h-3 text-slate-500" />}
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Ubah</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ubah PIN Owner */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-slate-700" />
          <h2 className="text-sm font-bold text-slate-900">Ubah PIN Owner</h2>
        </div>
        <p className="text-xs text-slate-500">
          PIN digunakan untuk membuka tab Laporan, menghapus nota, dan mengubah tarif layanan (PIN default demo: 1234).
        </p>

        <form onSubmit={handleSubmitChangePin} className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={oldPinInput}
              onChange={(e) => {
                setOldPinInput(e.target.value.replace(/\D/g, ''));
                setPinError('');
              }}
              placeholder="PIN Lama"
              className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold tracking-widest text-slate-900"
            />
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPinInput}
              onChange={(e) => {
                setNewPinInput(e.target.value.replace(/\D/g, ''));
                setPinError('');
              }}
              placeholder="PIN Baru"
              className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold tracking-widest text-slate-900"
            />
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirmPinInput}
              onChange={(e) => {
                setConfirmPinInput(e.target.value.replace(/\D/g, ''));
                setPinError('');
              }}
              placeholder="Ulangi"
              className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-center text-sm font-bold tracking-widest text-slate-900"
            />
          </div>

          {pinError && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{pinError}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            Simpan PIN Baru
          </button>
        </form>
      </section>

      {/* Reset Data Demo */}
      <section className="bg-white rounded-2xl border border-rose-200 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-rose-700" />
          <h2 className="text-sm font-bold text-slate-900">Reset Data Demo</h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Mengembalikan semua data transaksi, layanan, pengeluaran, log aktivitas, dan PIN Owner ke data awal demo.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full min-h-[48px] rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data Demo</span>
          </button>
        ) : (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-2.5">
            <p className="text-xs font-bold text-rose-900 text-center">
              Yakin ingin mereset seluruh data ke kondisi awal demo?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
