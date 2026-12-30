import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Archive,
  Calculator,
  Clock,
  Home,
  ReceiptText,
  Wallet,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface AppShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  bottomActionBar?: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/stok', label: 'Stok', icon: Archive, end: false },
  { to: '/kasir', label: 'Kasir', icon: Calculator, end: false },
  { to: '/keuangan', label: 'Keuangan', icon: Wallet, end: false },
  { to: '/pengeluaran', label: 'Keluar', icon: ReceiptText, end: false },
];

export const AppShell: React.FC<AppShellProps> = ({
  title,
  subtitle = 'Cabang Pinang Ranti',
  children,
  bottomActionBar,
}) => {
  return (
    <div className="min-h-screen w-full bg-[#ECEAE4] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[#F7F7F5] relative flex flex-col shadow-[0_0_40px_rgba(20,20,19,0.08)]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#ECEAE4] px-4 py-3 no-print">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <BrandLogo />
              <div className="min-w-0">
                <h1 className="text-[18px] font-bold tracking-[-0.02em] text-[#141413] leading-tight truncate">
                  {title}
                </h1>
                <p className="text-[12px] font-medium text-[#6E6C65] leading-tight truncate mt-0.5">
                  {subtitle}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-[#FFD414] text-[#141413] rounded-full px-3 py-1.5 text-[11px] font-bold shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <Clock className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>05.00–Maghrib</span>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main
          className={`flex-1 px-4 pt-4 ${
            bottomActionBar ? 'pb-[168px]' : 'pb-[96px]'
          }`}
        >
          {children}
        </main>

        {/* Optional Sticky Bottom Action Bar (Stok Awal & Kasir) */}
        {bottomActionBar && (
          <div className="fixed bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white border-t border-[#E7E5DE] px-4 py-3 shadow-[0_-6px_20px_rgba(20,20,19,0.06)] no-print">
            {bottomActionBar}
          </div>
        )}

        {/* Fixed Bottom Navigation */}
        <nav
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white border-t border-[#E7E5DE] px-2 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] h-[72px] flex items-center no-print"
          aria-label="Navigasi utama"
        >
          <div className="grid grid-cols-5 gap-1 w-full">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 py-2 rounded-2xl transition-colors ${
                    isActive
                      ? 'bg-[#FFD414] text-[#141413] font-bold'
                      : 'text-[#55534D] hover:bg-[#F4F3EF] font-medium'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-[21px] h-[21px] ${
                        isActive ? 'stroke-[2.5]' : 'stroke-[1.9]'
                      }`}
                    />
                    <span className="text-[11px] leading-none">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};
