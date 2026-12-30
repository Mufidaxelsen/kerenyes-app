import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PageSkeleton } from '../components/LoadingSkeleton';
import { RecapDatePickerModal } from '../components/modals/RecapDatePickerModal';
import { useStore } from '../context/StoreContext';
import type { RecapPeriod } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

export const KeuanganPage: React.FC = () => {
  const { isLoading, activeDay, operationalDays, getRecapFor } = useStore();

  const [period, setPeriod] = useState<RecapPeriod>('harian');
  const [selectedDate, setSelectedDate] = useState<string>(activeDay.business_date);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Sync selected date when active day changes via Ganti Hari
  React.useEffect(() => {
    setSelectedDate(activeDay.business_date);
  }, [activeDay.business_date]);

  const recap = useMemo(
    () => getRecapFor(period, selectedDate),
    [getRecapFor, period, selectedDate]
  );

  const dateOptions = useMemo(() => {
    return operationalDays.map((day) => {
      const r = getRecapFor('harian', day.business_date);
      return {
        businessDate: day.business_date,
        isToday: day.business_date === activeDay.business_date,
        totalPortions: r.totalPortions,
        totalSales: r.totalSales,
      };
    });
  }, [operationalDays, activeDay.business_date, getRecapFor]);

  return (
    <AppShell title="Keuangan" subtitle="Cabang Pinang Ranti">
      {isLoading ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-4">
          {/* Period Segmented Tabs */}
          <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#ECEAE4]">
            {(
              [
                { key: 'harian', label: 'Harian' },
                { key: 'mingguan', label: 'Mingguan' },
                { key: 'bulanan', label: 'Bulanan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setPeriod(tab.key)}
                className={`h-[42px] rounded-xl text-[13.5px] font-bold transition ${
                  period === tab.key
                    ? 'bg-[#FFD414] text-[#141413] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                    : 'text-[#5C5A54] hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tanggal Rekap Card */}
          <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[16px] font-bold text-[#141413]">
                  Tanggal Rekap
                </h2>
                <p className="text-[12px] text-[#6E6C65] leading-snug mt-0.5">
                  Klik untuk memilih tanggal rekapan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="shrink-0 inline-flex items-center gap-2 bg-[#FFF9DC] border border-[#FFD414] rounded-2xl px-3.5 py-2.5 text-[#141413] hover:bg-[#FFF3BD] transition"
              >
                <Calendar className="w-4 h-4 stroke-[2.2]" />
                <span className="font-num text-[13px] font-bold">{selectedDate}</span>
                <ChevronDown className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>

            {/* Quick Date Chips */}
            <div className="mt-3 flex flex-wrap gap-2">
              {dateOptions.slice(0, 4).map((opt) => {
                const isSelected = opt.businessDate === selectedDate;
                return (
                  <button
                    key={opt.businessDate}
                    type="button"
                    onClick={() => setSelectedDate(opt.businessDate)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold transition ${
                      isSelected
                        ? 'bg-[#FFD414] text-[#141413]'
                        : 'bg-[#F0EFEA] text-[#55534D] hover:bg-[#E5E3DC]'
                    }`}
                  >
                    {opt.isToday ? 'Hari Ini' : opt.businessDate}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Hero Net Profit Card */}
          <section className="rounded-[24px] bg-[#141413] text-white p-5 shadow-[0_6px_20px_rgba(20,20,19,0.14)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-white/90">
                Laba Bersih (Net Profit)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FFD414] text-[#141413] text-[11px] font-bold shrink-0">
                {recap.label}
              </span>
            </div>
            <div
              className={`font-num text-[34px] font-extrabold tracking-[-0.03em] mt-2 leading-none ${
                recap.netProfit < 0 ? 'text-[#FCA5A5]' : 'text-[#FFD414]'
              }`}
            >
              {formatCurrency(recap.netProfit)}
            </div>
            <p className="text-[12.5px] text-white/75 mt-3 font-medium">
              Total Penjualan − Modal − Pengeluaran
            </p>
          </section>

          {/* 2x2 Summary KPI Grid */}
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4">
              <div className="text-[12.5px] font-semibold text-[#6E6C65]">
                Total Penjualan
              </div>
              <div className="font-num text-[19px] font-bold text-[#141413] mt-1.5">
                {formatCurrency(recap.totalSales)}
              </div>
            </div>

            <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4">
              <div className="text-[12.5px] font-semibold text-[#6E6C65]">
                Uang Modal
              </div>
              <div className="font-num text-[19px] font-bold text-[#141413] mt-1.5">
                {formatCurrency(recap.totalCapital)}
              </div>
            </div>

            <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4">
              <div className="text-[12.5px] font-semibold text-[#6E6C65]">
                Laba Kotor
              </div>
              <div
                className={`font-num text-[19px] font-bold mt-1.5 ${
                  recap.grossProfit < 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
                }`}
              >
                {formatCurrency(recap.grossProfit)}
              </div>
            </div>

            <div className="rounded-[22px] bg-white border border-[#E7E5DE] p-4">
              <div className="text-[12.5px] font-semibold text-[#6E6C65]">
                Pengeluaran
              </div>
              <div className="font-num text-[19px] font-bold text-[#B91C1C] mt-1.5">
                {formatCurrency(recap.totalExpenses)}
              </div>
            </div>
          </section>

          {/* Rincian Pengeluaran */}
          <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-bold text-[#141413]">
                Rincian Pengeluaran
              </h3>
              <Link
                to="/pengeluaran"
                className="text-[13px] font-bold text-[#141413] underline underline-offset-2 hover:opacity-75"
              >
                + Catat
              </Link>
            </div>

            <div className="divide-y divide-[#ECEAE4] text-[13.5px]">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-[#55534D]">Rutin (Listrik & Bensin Motor)</span>
                <span className="font-num font-bold text-[#141413]">
                  {formatCurrency(recap.routineExpenses)}
                </span>
              </div>
              <div className="py-2.5 pb-1 flex items-center justify-between gap-2">
                <span className="text-[#55534D]">Pengeluaran Tak Terduga</span>
                <span className="font-num font-bold text-[#141413]">
                  {formatCurrency(recap.unexpectedExpenses)}
                </span>
              </div>
            </div>
          </section>

          {/* Rincian Modal Stok Awal */}
          <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-bold text-[#141413]">
                Rincian Modal Stok Awal
              </h3>
              <Link
                to="/stok"
                className="text-[13px] font-bold text-[#141413] underline underline-offset-2 hover:opacity-75"
              >
                Atur Stok
              </Link>
            </div>

            <div className="divide-y divide-[#ECEAE4] text-[13.5px]">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-[#55534D]">
                  Modal Ayam Utuh ({recap.wholeChickenQty} ekor ={' '}
                  {recap.wholeChickenQty * 9} ptg)
                </span>
                <span className="font-num font-bold text-[#141413] shrink-0">
                  {formatCurrency(recap.chickenCapital)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-[#55534D]">Tepung, Minyak & Saus Sachet</span>
                <span className="font-num font-bold text-[#141413] shrink-0">
                  {formatCurrency(recap.ingredientsCapital)}
                </span>
              </div>
              <div className="py-2.5 pb-1 flex items-center justify-between gap-2">
                <span className="text-[#55534D]">Plastik, Cup & Kemasan Ayam/Kecil</span>
                <span className="font-num font-bold text-[#141413] shrink-0">
                  {formatCurrency(recap.packagingCapital)}
                </span>
              </div>
            </div>
          </section>

          {/* Menu Terbeli */}
          <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-bold text-[#141413]">Menu Terbeli</h3>
              <span className="px-3 py-1 rounded-full bg-[#F4F3EF] text-[#141413] text-[12px] font-bold font-num">
                {recap.totalPortions} porsi
              </span>
            </div>

            {recap.soldItems.length === 0 ? (
              <div className="rounded-2xl bg-[#F7F7F5] py-6 px-4 text-center text-[13px] text-[#6E6C65]">
                Belum ada penjualan pada periode ini.
              </div>
            ) : (
              <div className="divide-y divide-[#ECEAE4]">
                {recap.soldItems.map((item) => (
                  <div
                    key={item.product_id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-[14px] font-bold text-[#141413]">
                        {item.name}
                      </div>
                      <div className="text-[12px] font-medium text-[#6E6C65]">
                        {item.qty} porsi terjual
                      </div>
                    </div>
                    <span className="font-num text-[14.5px] font-bold text-[#141413]">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <RecapDatePickerModal
        open={pickerOpen}
        selectedDate={selectedDate}
        options={dateOptions}
        onClose={() => setPickerOpen(false)}
        onSelectDate={(date) => setSelectedDate(date)}
      />
    </AppShell>
  );
};
