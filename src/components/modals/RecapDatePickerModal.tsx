import React from 'react';
import { X } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

interface SavedDateOption {
  businessDate: string;
  isToday: boolean;
  totalPortions: number;
  totalSales: number;
}

interface RecapDatePickerModalProps {
  open: boolean;
  selectedDate: string;
  options: SavedDateOption[];
  onClose: () => void;
  onSelectDate: (date: string) => void;
}

export const RecapDatePickerModal: React.FC<RecapDatePickerModalProps> = ({
  open,
  selectedDate,
  options,
  onClose,
  onSelectDate,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recap-date-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 pb-8 shadow-2xl animate-sheet-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="recap-date-title" className="text-[22px] font-bold tracking-[-0.02em] text-[#141413]">
              Pilih Tanggal Rekap
            </h2>
            <p className="text-[13.5px] text-[#6E6C65] mt-1">
              Pilih tanggal tersimpan atau cari tanggal lain
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#E7E5DE] flex items-center justify-center text-[#141413] hover:bg-[#F7F7F5] shrink-0"
            aria-label="Tutup pilih tanggal"
          >
            <X className="w-4 h-4 stroke-[2.4]" />
          </button>
        </div>

        <div className="mt-5 space-y-2.5 max-h-[260px] overflow-y-auto pr-0.5">
          {options.map((opt) => {
            const isSelected = opt.businessDate === selectedDate;
            return (
              <button
                key={opt.businessDate}
                type="button"
                onClick={() => {
                  onSelectDate(opt.businessDate);
                  onClose();
                }}
                className={`w-full rounded-2xl px-4 py-3.5 flex items-center justify-between text-left transition border-2 ${
                  isSelected
                    ? 'bg-[#FFF9DC] border-[#FFD414]'
                    : 'bg-white border-[#E7E5DE] hover:bg-[#F7F7F5]'
                }`}
              >
                <div>
                  <div className="text-[14.5px] font-bold text-[#141413]">
                    {opt.isToday ? `Hari Ini (${opt.businessDate})` : opt.businessDate}
                  </div>
                  <div className="text-[12.5px] text-[#6E6C65] mt-0.5">
                    {opt.totalPortions} porsi terjual
                  </div>
                </div>
                <span className="font-num text-[15px] font-bold text-[#141413]">
                  {formatCurrency(opt.totalSales)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E7E5DE]">
          <label
            htmlFor="custom-recap-date"
            className="block text-[13.5px] font-bold text-[#141413] mb-2"
          >
            Atau Pilih Tanggal Lain
          </label>
          <input
            id="custom-recap-date"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) {
                onSelectDate(e.target.value);
                onClose();
              }
            }}
            className="w-full h-[50px] rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE] px-4 font-num text-[15px] font-medium text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#FFD414]"
          />
        </div>
      </div>
    </div>
  );
};
