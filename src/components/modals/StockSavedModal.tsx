import React from 'react';
import { Archive, Calculator, X } from 'lucide-react';
import type { SavedStockConfirmation } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';

interface StockSavedModalProps {
  open: boolean;
  data: SavedStockConfirmation | null;
  onClose: () => void;
  onGoToCashier: () => void;
  onGoToFinance: () => void;
}

export const StockSavedModal: React.FC<StockSavedModalProps> = ({
  open,
  data,
  onClose,
  onGoToCashier,
  onGoToFinance,
}) => {
  if (!open || !data) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[1px] px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-saved-title"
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
            <Archive className="w-8 h-8 text-[#166534] stroke-[2.2]" />
          </div>

          <h2 id="stock-saved-title" className="text-[22px] font-bold tracking-[-0.02em] text-[#141413] leading-snug">
            Stok Tersimpan di Stok Harian & Kasir
          </h2>
          <p className="text-[13.5px] text-[#5F5D57] leading-relaxed mt-2">
            Pemecahan 1 ekor = 9 potong telah ditambahkan ke stok siap jual. Form Stok Awal sudah direset ke 0.
          </p>
        </div>

        <div className="mt-5 rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE] p-4 space-y-2.5 text-[13.5px]">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#E5E3DC]">
            <span className="text-[#6E6C65] font-medium">Total Modal Masuk</span>
            <span className="font-num text-[20px] font-bold text-[#141413]">
              {formatCurrency(data.totalCapital)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#141413]">Ayam Utuh Masuk</span>
            <span className="font-num font-semibold text-[#141413]">
              {data.wholeChickenQty} ekor ({data.breakdown.total} ptg)
            </span>
          </div>

          <div className="flex items-start justify-between gap-4">
            <span className="text-[#141413] shrink-0">Potongan</span>
            <span className="font-num text-[12.5px] text-[#141413] text-right leading-snug">
              {data.breakdown.dada} Dada · {data.breakdown.paha_atas} P.Atas · {data.breakdown.paha_bawah} P.Bawah · {data.breakdown.sayap} Sayap
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onGoToCashier}
            className="w-full h-[50px] rounded-2xl bg-[#FFD414] text-[#141413] text-[15px] font-bold flex items-center justify-center gap-2 hover:bg-[#F5C800] active:scale-[0.98] transition"
          >
            <Calculator className="w-5 h-5 stroke-[2.2]" />
            <span>Lanjut ke Layar Kasir</span>
          </button>
          <button
            type="button"
            onClick={onGoToFinance}
            className="w-full h-[46px] rounded-2xl border border-[#DFDDD6] bg-white text-[#141413] text-[14px] font-bold hover:bg-[#F7F7F5] active:scale-[0.98] transition"
          >
            Lihat Rincian Modal di Keuangan
          </button>
        </div>
      </div>
    </div>
  );
};
