import React, { useState } from 'react';
import { Check, Pencil, Printer, Wallet, X } from 'lucide-react';
import type { Transaction } from '../../types';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatTimeWIB } from '../../utils/date';

interface TransactionSavedModalProps {
  open: boolean;
  transaction: Transaction | null;
  mode?: 'detailed' | 'compact';
  onClose: () => void;
  onGoToFinance: () => void;
  onEditOrder: (tx: Transaction) => void;
  onNewOrder: () => void;
}

export const TransactionSavedModal: React.FC<TransactionSavedModalProps> = ({
  open,
  transaction,
  mode = 'detailed',
  onClose,
  onGoToFinance,
  onEditOrder,
  onNewOrder,
}) => {
  const [viewMode, setViewMode] = useState<'detailed' | 'compact'>(mode);

  React.useEffect(() => {
    if (open) {
      setViewMode(mode);
    }
  }, [open, mode]);

  if (!open || !transaction) return null;

  const totalItems = transaction.items.reduce((sum, i) => sum + i.qty, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[1px] px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-saved-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[382px] bg-white rounded-[28px] p-6 relative shadow-2xl animate-modal-in print-receipt"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-[#E7E5DE] flex items-center justify-center text-[#141413] hover:bg-[#F7F7F5] no-print"
          aria-label="Tutup popup"
        >
          <X className="w-4 h-4 stroke-[2.4]" />
        </button>

        <div className="flex flex-col items-center text-center pt-1">
          <div className="w-[70px] h-[70px] rounded-full bg-[#E3F9EA] flex items-center justify-center mb-4">
            <div className="w-9 h-9 rounded-full bg-[#166534] flex items-center justify-center">
              <Check className="w-5 h-5 text-white stroke-[3]" />
            </div>
          </div>

          {viewMode === 'detailed' ? (
            <>
              <h2 id="tx-saved-title" className="text-[22px] font-bold tracking-[-0.02em] text-[#141413] leading-snug">
                Transaksi Tersimpan di Keuangan
              </h2>
              <p className="text-[13.5px] text-[#5F5D57] leading-relaxed mt-2">
                Stok potongan ayam & kemasan berkurang otomatis. Keranjang kasir sudah direset.
              </p>
            </>
          ) : (
            <>
              <h2 id="tx-saved-title" className="text-[22px] font-bold tracking-[-0.02em] text-[#141413] leading-snug">
                Transaksi Tersimpan
              </h2>
              <p className="text-[13.5px] text-[#5F5D57] leading-relaxed mt-2">
                Pesanan sudah disimpan.
                <br />
                Kamu bisa mulai pesanan baru.
              </p>
            </>
          )}
        </div>

        <div className="mt-5 rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE] p-4 space-y-2.5 text-[14px]">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#E5E3DC]">
            <span className="text-[#6E6C65] font-medium">Total Dibayar</span>
            <span className="font-num text-[21px] font-bold text-[#141413]">
              {formatCurrency(transaction.total_amount)}
            </span>
          </div>

          {viewMode === 'detailed' ? (
            <div className="space-y-2">
              {transaction.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 text-[13.5px]">
                  <span className="text-[#141413]">
                    {item.product_name ?? 'Menu'} ×{item.qty}
                  </span>
                  <span className="font-num font-medium text-[#141413]">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#E5E3DC] flex items-center justify-between text-[12px] text-[#6E6C65]">
                <span>Pukul {formatTimeWIB(transaction.created_at)} WIB</span>
                <span className="uppercase font-semibold">{transaction.payment_method}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between text-[14px] text-[#141413] font-medium">
              <span>{totalItems} item dipilih</span>
              <span className="text-[12px] text-[#6E6C65] uppercase font-semibold">
                {transaction.payment_method}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-2.5 no-print">
          <button
            type="button"
            onClick={onGoToFinance}
            className="w-full h-[50px] rounded-2xl bg-[#FFD414] text-[#141413] text-[15px] font-bold flex items-center justify-center gap-2 hover:bg-[#F5C800] active:scale-[0.98] transition"
          >
            <Wallet className="w-5 h-5 stroke-[2.2]" />
            <span>Lihat di Keuangan</span>
          </button>

          {viewMode === 'detailed' ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onEditOrder(transaction)}
                className="h-[46px] rounded-2xl border border-[#DFDDD6] bg-white text-[#141413] text-[14px] font-bold flex items-center justify-center gap-1.5 hover:bg-[#F7F7F5] transition"
              >
                <Pencil className="w-4 h-4 stroke-[2.2]" />
                <span>Edit Pesanan</span>
              </button>
              <button
                type="button"
                onClick={onNewOrder}
                className="h-[46px] rounded-2xl border border-[#DFDDD6] bg-white text-[#141413] text-[14px] font-bold hover:bg-[#F7F7F5] transition"
              >
                Pesanan Baru
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onNewOrder}
              className="w-full h-[46px] rounded-2xl border border-[#DFDDD6] bg-white text-[#141413] text-[14px] font-bold hover:bg-[#F7F7F5] transition"
            >
              Pesanan Baru
            </button>
          )}

          {/* Subtle links for receipt print & switching 3b/3c view */}
          <div className="flex items-center justify-center gap-4 pt-1 text-[12px] font-semibold text-[#6E6C65]">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 hover:text-[#141413]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Struk</span>
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'detailed' ? 'compact' : 'detailed'))}
              className="hover:text-[#141413] underline underline-offset-2"
            >
              {viewMode === 'detailed' ? 'Mode Ringkas' : 'Lihat Rincian'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
