import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  Calculator,
  Drumstick,
  ReceiptText,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PageSkeleton } from '../components/LoadingSkeleton';
import { ChangeDayModal } from '../components/modals/ChangeDayModal';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/formatCurrency';

export const BerandaPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isLoading,
    isSupabaseMode,
    activeDay,
    isNewDayBanner,
    activeChickenStock,
    activeTransactions,
    activeExpenses,
    switchDay,
  } = useStore();
  const [changeDayOpen, setChangeDayOpen] = useState(false);

  const totalSales = activeTransactions.reduce((sum, t) => sum + t.total_amount, 0);
  const totalExpenses = activeExpenses.reduce((sum, e) => sum + e.amount, 0);
  const pahaTotal = activeChickenStock.paha_atas + activeChickenStock.paha_bawah;

  return (
    <AppShell title="KerenYesApp" subtitle="Cabang Pinang Ranti">
      {isLoading ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-4">
          {/* Outlet Heading & Status */}
          <div className="flex items-start justify-between gap-2 pt-0.5">
            <div>
              <p className="text-[13px] font-semibold text-[#6E6C65]">
                Gerai Ibu Siti Rahmawati
              </p>
              <h2 className="text-[24px] font-bold tracking-[-0.025em] text-[#141413] leading-tight mt-0.5">
                Ringkasan Hari Ini
              </h2>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E3F9EA] text-[#166534] text-[12px] font-bold shrink-0 mt-4">
              {activeDay.status === 'open' ? 'Gerai Buka' : 'Tutup'}
            </span>
          </div>

          {/* Dark Hero Card: Total Penjualan */}
          <section className="rounded-[24px] bg-[#141413] text-white p-5 shadow-[0_6px_20px_rgba(20,20,19,0.14)]">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-white/90">
                Total Penjualan Hari Ini
              </span>
              <TrendingUp className="w-5 h-5 text-[#FFD414] stroke-[2.4]" />
            </div>
            <div className="font-num text-[34px] font-extrabold tracking-[-0.03em] text-[#FFD414] mt-2 leading-none">
              {formatCurrency(totalSales)}
            </div>
            <p className="text-[13px] text-white/80 mt-3 font-medium">
              {activeTransactions.length} transaksi hari ini ·{' '}
              {isSupabaseMode ? 'Tersinkron Supabase' : 'Tersimpan lokal'}
            </p>
          </section>

          {/* Mini KPI Row */}
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#6E6C65]">Sisa Ayam</span>
                <Drumstick className="w-5 h-5 text-[#4A4842] stroke-[2]" />
              </div>
              <div className="font-num text-[22px] font-bold text-[#141413] mt-2.5 leading-tight">
                {activeChickenStock.total} potong
              </div>
              <p className="text-[11.5px] font-semibold text-[#55534D] mt-1.5 leading-snug">
                Dada {activeChickenStock.dada} · Paha {pahaTotal} · Sayap{' '}
                {activeChickenStock.sayap}
              </p>
            </div>

            <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#6E6C65]">
                  Pengeluaran
                </span>
                <ReceiptText className="w-5 h-5 text-[#B91C1C] stroke-[2]" />
              </div>
              <div className="font-num text-[22px] font-bold text-[#B91C1C] mt-2.5 leading-tight">
                {formatCurrency(totalExpenses)}
              </div>
              <p className="text-[11.5px] font-semibold text-[#55534D] mt-1.5 leading-snug">
                Listrik, bensin & harian
              </p>
            </div>
          </section>

          {/* Menu Cepat Gerai */}
          <section className="pt-1">
            <h3 className="text-[16px] font-bold text-[#141413] mb-3">
              Menu Cepat Gerai
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('/kasir')}
                className="rounded-[22px] bg-[#FFD414] border border-[#F0C600] p-4 text-left flex flex-col justify-between min-h-[126px] shadow-[0_2px_6px_rgba(255,212,20,0.28)] active:scale-[0.98] transition"
              >
                <div className="w-11 h-11 rounded-[14px] bg-[#141413] flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-[#FFD414] stroke-[2.2]" />
                </div>
                <div className="mt-3">
                  <div className="text-[18px] font-bold text-[#141413] leading-tight">
                    Kasir
                  </div>
                  <div className="text-[12px] font-semibold text-[#3B392F] mt-0.5">
                    Catat pesanan cepat
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/stok')}
                className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 text-left flex flex-col justify-between min-h-[126px] hover:bg-[#FAFAF8] active:scale-[0.98] transition"
              >
                <div className="w-11 h-11 rounded-[14px] bg-[#F4F3EF] flex items-center justify-center">
                  <Archive className="w-6 h-6 text-[#141413] stroke-[2.1]" />
                </div>
                <div className="mt-3">
                  <div className="text-[18px] font-bold text-[#141413] leading-tight">
                    Stok Awal
                  </div>
                  <div className="text-[12px] font-semibold text-[#6E6C65] mt-0.5">
                    Ayam ekor & bahan
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/keuangan')}
                className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 text-left flex flex-col justify-between min-h-[126px] hover:bg-[#FAFAF8] active:scale-[0.98] transition"
              >
                <div className="w-11 h-11 rounded-[14px] bg-[#F4F3EF] flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-[#141413] stroke-[2.1]" />
                </div>
                <div className="mt-3">
                  <div className="text-[18px] font-bold text-[#141413] leading-tight">
                    Keuangan
                  </div>
                  <div className="text-[12px] font-semibold text-[#6E6C65] mt-0.5">
                    Rekap & laba bersih
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/pengeluaran')}
                className="rounded-[22px] bg-white border border-[#E7E5DE] p-4 text-left flex flex-col justify-between min-h-[126px] hover:bg-[#FAFAF8] active:scale-[0.98] transition"
              >
                <div className="w-11 h-11 rounded-[14px] bg-[#F4F3EF] flex items-center justify-center">
                  <ReceiptText className="w-6 h-6 text-[#141413] stroke-[2.1]" />
                </div>
                <div className="mt-3">
                  <div className="text-[18px] font-bold text-[#141413] leading-tight">
                    Pengeluaran
                  </div>
                  <div className="text-[12px] font-semibold text-[#6E6C65] mt-0.5">
                    Listrik, bensin, dll
                  </div>
                </div>
              </button>
            </div>
          </section>

          {/* Stok Potongan Ayam Summary Card */}
          <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-bold text-[#141413]">
                Stok Potongan Ayam
              </h3>
              <Link
                to="/stok"
                className="text-[13px] font-bold text-[#141413] underline underline-offset-2 hover:opacity-75"
              >
                Atur Stok
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Dada', qty: activeChickenStock.dada },
                { label: 'P. Atas', qty: activeChickenStock.paha_atas },
                { label: 'P. Bawah', qty: activeChickenStock.paha_bawah },
                { label: 'Sayap', qty: activeChickenStock.sayap },
              ].map((part) => (
                <div
                  key={part.label}
                  className="rounded-2xl bg-[#F4F3EF] py-3 px-1.5 text-center"
                >
                  <div className="text-[11px] font-semibold text-[#6E6C65]">
                    {part.label}
                  </div>
                  <div className="font-num text-[22px] font-bold text-[#141413] mt-0.5 leading-tight">
                    {part.qty}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3.5 pt-3.5 border-t border-[#ECEAE4] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-[#3E3D38]">
                  Tanggal aktif: {activeDay.business_date}
                </div>
                <div className="text-[11px] text-[#6E6C65] leading-snug mt-0.5">
                  {isNewDayBanner
                    ? 'Sisa stok dari hari sebelumnya tetap ada'
                    : 'Ganti hari mereset penjualan, sisa stok tetap'}
                </div>
              </div>

              {isNewDayBanner ? (
                <button
                  type="button"
                  onClick={() => setChangeDayOpen(true)}
                  className="px-3.5 py-2.5 rounded-2xl bg-[#E3F9EA] text-[#166534] text-[12px] font-bold shrink-0 hover:bg-[#D1F5DD] transition"
                >
                  Hari Baru
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setChangeDayOpen(true)}
                  className="px-3.5 py-2.5 rounded-2xl bg-[#F4F3EF] text-[#141413] text-[12px] font-bold shrink-0 hover:bg-[#EAE8E1] active:scale-[0.98] transition"
                >
                  Ganti Hari
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      <ChangeDayModal
        open={changeDayOpen}
        currentDate={activeDay.business_date}
        onClose={() => setChangeDayOpen(false)}
        onConfirm={switchDay}
      />
    </AppShell>
  );
};
