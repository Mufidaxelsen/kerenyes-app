import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Minus, Pencil, Plus } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PageSkeleton } from '../components/LoadingSkeleton';
import { TransactionSavedModal } from '../components/modals/TransactionSavedModal';
import { useStore } from '../context/StoreContext';
import type { PaymentMethod, Transaction } from '../types';
import { formatTimeWIB } from '../utils/date';
import { formatCurrency } from '../utils/formatCurrency';

export const KasirPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isLoading,
    products,
    activeTransactions,
    getRemainingStockForProduct,
    saveTransaction,
    editingTransaction,
    setEditingTransaction,
    pushToast,
  } = useStore();

  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('tunai');
  const [saving, setSaving] = useState(false);
  const [savedTx, setSavedTx] = useState<Transaction | null>(null);
  const [modalMode, setModalMode] = useState<'detailed' | 'compact'>('detailed');

  // Load transaction into cart when Edit is triggered
  useEffect(() => {
    if (editingTransaction) {
      const next: Record<string, number> = {};
      for (const item of editingTransaction.items) {
        next[item.product_id] = item.qty;
      }
      setCart(next);
      setPaymentMethod(editingTransaction.payment_method);
    }
  }, [editingTransaction]);

  const getEffectiveRemaining = (productId: string): number | null => {
    const baseRemaining = getRemainingStockForProduct(productId);
    if (baseRemaining === null) return null;
    const restored =
      editingTransaction?.items.find((i) => i.product_id === productId)?.qty ?? 0;
    return baseRemaining + restored;
  };

  const { totalQty, totalAmount } = useMemo(() => {
    let qty = 0;
    let amount = 0;
    for (const product of products) {
      const count = cart[product.id] ?? 0;
      if (count > 0) {
        qty += count;
        amount += count * product.price;
      }
    }
    return { totalQty: qty, totalAmount: amount };
  }, [cart, products]);

  const increment = (productId: string, name: string) => {
    const remaining = getEffectiveRemaining(productId);
    const current = cart[productId] ?? 0;
    if (remaining !== null && current >= remaining) {
      pushToast('error', `Stok ${name} tersisa ${remaining} ptg`);
      return;
    }
    setCart((prev) => ({ ...prev, [productId]: current + 1 }));
  };

  const decrement = (productId: string) => {
    const current = cart[productId] ?? 0;
    if (current <= 0) return;
    setCart((prev) => {
      const next = { ...prev };
      if (current === 1) {
        delete next[productId];
      } else {
        next[productId] = current - 1;
      }
      return next;
    });
  };

  const handleReset = () => {
    setCart({});
    setEditingTransaction(null);
  };

  const handleSave = async () => {
    if (totalQty === 0) return;
    setSaving(true);
    try {
      const items = Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([product_id, qty]) => ({ product_id, qty }));
      const result = await saveTransaction(
        items,
        paymentMethod,
        editingTransaction?.id ?? null
      );
      setCart({});
      setModalMode(editingTransaction ? 'compact' : 'detailed');
      setSavedTx(result);
    } catch (err) {
      if (err instanceof Error) {
        pushToast('error', err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEditExisting = (tx: Transaction) => {
    setSavedTx(null);
    setEditingTransaction(tx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bottomBar = (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-[11.5px] font-semibold text-[#6E6C65]">
          {totalQty} item dipilih
        </div>
        <div className="font-num text-[22px] font-bold text-[#141413] leading-tight">
          {formatCurrency(totalAmount)}
        </div>
      </div>

      <button
        type="button"
        disabled={totalQty === 0 || saving}
        onClick={() => void handleSave()}
        className={`h-[50px] px-5 rounded-2xl text-[15px] font-bold inline-flex items-center gap-2 transition ${
          totalQty === 0
            ? 'bg-[#EFEDE8] border border-[#E0DDD6] text-[#8E8B82] cursor-not-allowed'
            : 'bg-[#FFD414] text-[#141413] hover:bg-[#F5C800] active:scale-[0.98]'
        }`}
      >
        <CheckCircle2 className="w-[18px] h-[18px] stroke-[2.3]" />
        <span>
          {saving
            ? 'Menyimpan...'
            : editingTransaction
            ? 'Update Pesanan'
            : 'Simpan Transaksi'}
        </span>
      </button>
    </div>
  );

  return (
    <AppShell
      title="Kasir Cepat"
      subtitle="Cabang Pinang Ranti"
      bottomActionBar={bottomBar}
    >
      {isLoading ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-4">
          {/* Edit Banner if active */}
          {editingTransaction && (
            <div className="rounded-2xl bg-[#FFF9DC] border border-[#FFD414] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-bold text-[#141413]">
                Mode Edit · Pukul {formatTimeWIB(editingTransaction.created_at)} WIB
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="font-bold text-[#B91C1C] underline underline-offset-2"
              >
                Batal
              </button>
            </div>
          )}

          {/* Header Hint + Reset */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-[#55534D]">
              Tekan menu untuk tambah pesanan
            </span>
            <button
              type="button"
              onClick={handleReset}
              disabled={totalQty === 0 && !editingTransaction}
              className={`text-[13px] font-bold underline underline-offset-2 transition ${
                totalQty === 0 && !editingTransaction
                  ? 'text-[#E3B4B4] cursor-not-allowed'
                  : 'text-[#B91C1C] hover:opacity-75'
              }`}
            >
              Reset
            </button>
          </div>

          {/* 2-Column Menu Grid */}
          <section className="grid grid-cols-2 gap-3">
            {products.map((product) => {
              const qty = cart[product.id] ?? 0;
              const remaining = getEffectiveRemaining(product.id);
              const isOutOfStock = remaining !== null && remaining <= 0;
              const isSelected = qty > 0;

              return (
                <div
                  key={product.id}
                  onClick={() => {
                    if (!isOutOfStock) increment(product.id, product.name);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isOutOfStock) {
                      e.preventDefault();
                      increment(product.id, product.name);
                    }
                  }}
                  className={`rounded-[22px] p-3.5 flex flex-col justify-between min-h-[146px] transition select-none cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFF9DC] border-[2px] border-[#141413] shadow-[0_0_0_2px_#FFD414]'
                      : isOutOfStock
                      ? 'bg-[#F3F2EE] border border-[#E2E0D8] opacity-65 cursor-not-allowed'
                      : 'bg-white border border-[#E7E5DE] hover:border-[#D4D1C8]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h3 className="text-[15px] font-bold text-[#141413] leading-snug">
                        {product.name}
                      </h3>
                      {isOutOfStock && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] shrink-0">
                          Habis
                        </span>
                      )}
                    </div>
                    <div className="font-num text-[14.5px] font-bold text-[#141413] mt-0.5">
                      {formatCurrency(product.price)}
                    </div>
                    <div
                      className={`text-[11.5px] font-semibold mt-0.5 ${
                        remaining !== null && remaining <= 3
                          ? 'text-[#B91C1C]'
                          : 'text-[#6E6C65]'
                      }`}
                    >
                      {remaining !== null ? `Sisa: ${remaining} ptg` : 'Menu siap saji'}
                    </div>
                  </div>

                  {/* Stepper Controls */}
                  <div
                    className="mt-3 flex items-center justify-between gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => decrement(product.id)}
                      disabled={qty === 0}
                      className={`w-[44px] h-[44px] rounded-2xl flex items-center justify-center transition active:scale-95 ${
                        qty === 0
                          ? 'bg-[#ECEAE4] text-[#8E8B82] cursor-not-allowed'
                          : 'bg-white border border-[#E2E0D8] text-[#141413] hover:bg-[#F7F7F5]'
                      }`}
                      aria-label={`Kurangi ${product.name}`}
                    >
                      <Minus className="w-4 h-4 stroke-[2.5]" />
                    </button>

                    <span className="font-num text-[18px] font-bold text-[#141413] min-w-[24px] text-center">
                      {qty}
                    </span>

                    <button
                      type="button"
                      onClick={() => increment(product.id, product.name)}
                      disabled={isOutOfStock || (remaining !== null && qty >= remaining)}
                      className="w-[44px] h-[44px] rounded-2xl bg-[#FFD414] flex items-center justify-center text-[#141413] hover:bg-[#F5C800] active:scale-95 transition disabled:opacity-45"
                      aria-label={`Tambah ${product.name}`}
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Compact Payment Method Selector when cart has items */}
          {totalQty > 0 && (
            <section className="rounded-2xl bg-white border border-[#E7E5DE] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold text-[#6E6C65]">Pembayaran</span>
              <div className="flex items-center gap-1.5">
                {(['tunai', 'qris', 'transfer'] as PaymentMethod[]).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`px-3 py-1.5 rounded-xl text-[12px] font-bold uppercase transition ${
                      paymentMethod === method
                        ? 'bg-[#141413] text-[#FFD414]'
                        : 'bg-[#F4F3EF] text-[#55534D] hover:bg-[#EAE8E1]'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Transaksi Tersimpan Hari Ini */}
          <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-bold text-[#141413]">
                Transaksi Tersimpan
              </h3>
              <Link
                to="/keuangan"
                className="text-[13px] font-bold text-[#141413] underline underline-offset-2 hover:opacity-75"
              >
                Lihat Keuangan
              </Link>
            </div>

            {activeTransactions.length === 0 ? (
              <div className="rounded-2xl bg-[#F7F7F5] py-5 px-4 text-center text-[13px] text-[#6E6C65]">
                Belum ada transaksi hari ini. Pilih menu di atas lalu tekan{' '}
                <strong className="text-[#141413]">Simpan Transaksi</strong>.
              </div>
            ) : (
              <div className="divide-y divide-[#ECEAE4]">
                {activeTransactions.slice(0, 5).map((tx) => {
                  const summaryText = tx.items
                    .slice(0, 3)
                    .map((i) => `${i.product_name ?? 'Menu'} ×${i.qty}`)
                    .join(', ');
                  const extraCount = tx.items.length > 3 ? ` +${tx.items.length - 3}` : '';

                  return (
                    <div
                      key={tx.id}
                      className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#141413] leading-snug line-clamp-2">
                          {summaryText}
                          {extraCount}
                        </p>
                        <p className="text-[11.5px] font-medium text-[#6E6C65] mt-0.5">
                          Pukul {formatTimeWIB(tx.created_at)} WIB ·{' '}
                          <span className="uppercase">{tx.payment_method}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-num text-[13.5px] font-bold text-[#141413]">
                          {formatCurrency(tx.total_amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleEditExisting(tx)}
                          className="h-9 px-3 rounded-xl bg-[#F4F3EF] text-[#141413] text-[12px] font-bold inline-flex items-center gap-1 hover:bg-[#EAE8E1] active:scale-95 transition"
                        >
                          <Pencil className="w-3.5 h-3.5 stroke-[2.2]" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <TransactionSavedModal
        open={Boolean(savedTx)}
        transaction={savedTx}
        mode={modalMode}
        onClose={() => setSavedTx(null)}
        onGoToFinance={() => {
          setSavedTx(null);
          navigate('/keuangan');
        }}
        onEditOrder={handleEditExisting}
        onNewOrder={() => {
          setSavedTx(null);
          setCart({});
        }}
      />
    </AppShell>
  );
};
