import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Lock, Unlock, Store, PackageSearch } from 'lucide-react';
import { Outlet } from '../types';

interface HeaderProps {
  outlets: Outlet[];
  activeOutlet: Outlet;
  onSelectOutlet: (outletId: string) => void;
  isOwnerUnlocked: boolean;
  onToggleOwnerMode: () => void;
  onOpenTrackingPage: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  outlets,
  activeOutlet,
  onSelectOutlet,
  isOwnerUnlocked,
  onToggleOwnerMode,
  onOpenTrackingPage,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
      {/* Outlet Switcher Dropdown */}
      <div className="relative min-w-0 flex-1" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-expanded={dropdownOpen}
          aria-label="Pilih cabang outlet"
          className="flex items-center gap-2 min-h-[44px] px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200 text-left transition-colors max-w-full"
        >
          <Store className="w-4 h-4 text-sky-700 shrink-0" />
          <span className="text-sm font-bold text-slate-900 truncate">
            {activeOutlet.name}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
              dropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute left-0 top-full mt-1.5 w-64 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-50">
            <div className="px-3 py-1.5 text-xs font-semibold text-slate-500 border-b border-slate-100">
              Pilih Outlet Aktif
            </div>
            {outlets.map((outlet) => {
              const isActive = outlet.id === activeOutlet.id;
              return (
                <button
                  key={outlet.id}
                  type="button"
                  onClick={() => {
                    onSelectOutlet(outlet.id);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 min-h-[44px] flex flex-col justify-center transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-900 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-sm leading-tight">{outlet.name}</span>
                  <span className="text-xs text-slate-500 truncate mt-0.5">
                    {outlet.address}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Customer Tracking Portal Shortcut & Mode Indicator */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenTrackingPage}
          title="Halaman Lacak Cucian Pelanggan"
          aria-label="Buka halaman lacak cucian pelanggan"
          className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 flex items-center justify-center transition-colors shrink-0"
        >
          <PackageSearch className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onToggleOwnerMode}
          className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
            isOwnerUnlocked
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
          }`}
        >
          {isOwnerUnlocked ? (
            <>
              <Unlock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Mode Owner (Terbuka)</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>Mode Kasir</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
