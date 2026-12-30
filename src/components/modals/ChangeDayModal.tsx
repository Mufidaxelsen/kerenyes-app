import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { addDaysISO, formatDateLongID } from '../../utils/date';

interface ChangeDayModalProps {
  open: boolean;
  currentDate: string;
  onClose: () => void;
  onConfirm: (newDate: string) => Promise<void>;
}

export const ChangeDayModal: React.FC<ChangeDayModalProps> = ({
  open,
  currentDate,
  onClose,
  onConfirm,
}) => {
  const [newDate, setNewDate] = useState<string>(() => addDaysISO(currentDate, 1));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setNewDate(addDaysISO(currentDate, 1));
    }
  }, [open, currentDate]);

  if (!open) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(newDate);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[1px] px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-day-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[382px] bg-white rounded-[28px] p-6 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-[70px] h-[70px] rounded-full bg-[#FFF7D1] flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-[#141413] stroke-[2.2]" />
          </div>

          <h2 id="change-day-title" className="text-[24px] font-bold tracking-[-0.02em] text-[#141413]">
            Ganti Hari?
          </h2>
          <p className="text-[14px] text-[#5F5D57] leading-relaxed mt-2 max-w-[300px]">
            Penjualan harian akan dimulai dari Rp 0. Sisa stok ayam tetap tersedia.
          </p>
        </div>

        <div className="mt-5 rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE] p-4 space-y-3">
          <div className="flex items-center justify-between text-[14px]">
            <span className="text-[#6E6C65]">Tanggal aktif</span>
            <span className="font-bold text-[#141413]">{formatDateLongID(currentDate)}</span>
          </div>
          <div className="flex items-center justify-between text-[14px]">
            <label htmlFor="new-operational-date" className="text-[#6E6C65]">
              Tanggal baru
            </label>
            <input
              id="new-operational-date"
              type="date"
              value={newDate}
              onChange={(e) => e.target.value && setNewDate(e.target.value)}
              className="font-bold text-[#141413] bg-transparent text-right focus:outline-none focus:ring-2 focus:ring-[#FFD414] rounded-md px-1 cursor-pointer"
            />
          </div>
          <div className="text-right text-[12px] text-[#6E6C65] -mt-1.5">
            {formatDateLongID(newDate)}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="h-[48px] rounded-2xl border border-[#DFDDD6] bg-white text-[#141413] text-[15px] font-bold hover:bg-[#F7F7F5] active:scale-[0.98] transition"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={submitting}
            className="h-[48px] rounded-2xl bg-[#FFD414] text-[#141413] text-[15px] font-bold hover:bg-[#F5C800] active:scale-[0.98] transition disabled:opacity-60"
          >
            {submitting ? 'Memproses...' : 'Mulai Hari Baru'}
          </button>
        </div>
      </div>
    </div>
  );
};
