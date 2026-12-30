import React from 'react';
import { ReceiptText, Wallet, X } from 'lucide-react';
import type { Expense, ExpenseCategory } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';

const CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  listrik: 'Listrik',
  bensin: 'Bensin Motor',
  tak_terduga: 'Tak Terduga',
};

interface ExpenseSavedModalProps {
  open: boolean;
  expense: Expense | null;
  onClose: () => void;
  onGoToFinance: () => void;
  onAddAnother: () => void;
}

export const ExpenseSavedModal: React.FC<ExpenseSavedModalProps> = ({
  open,
  expense,
  onClose,
  onGoToFinance,
  onAddAnother,
}) => {
  if (!open || !expense) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[1px] px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-saved-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[382px] bg-white rounded-[28px] p-6 relative shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-[#E7E5DE] flex items-center justify-center text-[#141413] hover:bg-[#F7F7F5]"
          aria-label="Tutup popup"
        >
          <X className="w-4 h-4 stroke-[2.4]" />
        </button>

        <div className="flex flex-col items-center text-center pt-1">
          <div className="w-[70px] h-[70px] rounded-full bg-[#E3F9EA] flex items-center justify-center mb-4">
            <ReceiptText className="w-8 h-8 text-[#166534] stroke-[2.2]" />
          </div>

          <h2 id="expense-saved-title" className="text-[22px] font-bold tracking-[-0.02em] text-[#141413] leading-snug">
            Pengeluaran Tersimpan di Keuangan
          </h2>
          <p className="text-[13.5px] text-[#5F5D57] leading-relaxed mt-2">
            Catatan biaya otomatis memotong perhitungan Laba Bersih hari ini.
          </p>
        </div>

        <div className="mt-5 rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE] p-4 space-y-2.5 text-[14px]">
          <div className="flex items-center justify-between">
            <span className="text-[#6E6C65]">Kategori</span>
            <span className="font-bold text-[#141413]">
              {CATEGORY_LABEL[expense.category]}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#6E6C65]">Nominal</span>
            <span className="font-num font-bold text-[#B91C1C]">
              {formatCurrency(expense.amount)}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-[#6E6C65] shrink-0">Catatan</span>
            <span className="font-bold text-[#141413] text-right">
              {expense.note || '-'}
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onGoToFinance}
            className="w-full h-[50px] rounded-2xl bg-[#FFD414] text-[#141413] text-[15px] font-bold flex items-center justify-center gap-2 hover:bg-[#F5C800] active:scale-[0.98] transition"
          >
            <Wallet className="w-5 h-5 stroke-[2.2]" />
            <span>Lihat di Keuangan</span>
          </button>
          <button
            type="button"
            onClick={onAddAnother}
            className="w-full h-[46px] rounded-2xl border border-[#DFDDD6] bg-white text-[#141413] text-[14px] font-bold hover:bg-[#F7F7F5] active:scale-[0.98] transition"
          >
            Catat Pengeluaran Lain
          </button>
        </div>
      </div>
    </div>
  );
};
