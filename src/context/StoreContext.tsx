import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  calculateChickenBreakdown,
  createSeedLocalState,
  MATERIAL_DEFINITIONS,
} from '../services/seedData';
import {
  deleteExpenseSupabase,
  fetchAllDataFromSupabase,
  insertExpenseSupabase,
  isSupabaseConfigured,
  rpcCreatePosTransaction,
  rpcRecordOpeningStock,
  rpcStartNewOperationalDay,
  rpcUpdatePosTransaction,
} from '../services/supabase';
import type {
  ChickenStockSummary,
  Expense,
  ExpenseCategory,
  FinancialRecap,
  LocalStoreState,
  OperationalDay,
  PaymentMethod,
  Product,
  RecapPeriod,
  SavedStockConfirmation,
  StockBatch,
  StockMaterialEntry,
  ToastMessage,
  Transaction,
} from '../types';
import {
  createTimestampForDate,
  formatDateShortBadge,
  isSameMonth,
  isWithinDays,
} from '../utils/date';

const STORAGE_KEY = 'kerenyes_app_state_v1';

interface MaterialDraftInput {
  material_key: string;
  name: string;
  unit: string;
  group_name: 'bahan_baku' | 'kemasan';
  qty: number;
  amount: number;
}

interface StoreContextValue {
  isLoading: boolean;
  isSyncing: boolean;
  isSupabaseMode: boolean;
  activeDay: OperationalDay;
  isNewDayBanner: boolean;
  operationalDays: OperationalDay[];
  products: Product[];
  activeChickenStock: ChickenStockSummary;
  activeTransactions: Transaction[];
  activeExpenses: Expense[];
  activeBatches: StockBatch[];
  getRemainingStockForProduct: (productId: string) => number | null;
  getRecapFor: (period: RecapPeriod, dateKey: string) => FinancialRecap;
  switchDay: (newDate: string) => Promise<void>;
  saveOpeningStock: (
    wholeChickenQty: number,
    chickenCapital: number,
    materials: MaterialDraftInput[]
  ) => Promise<SavedStockConfirmation>;
  saveTransaction: (
    items: Array<{ product_id: string; qty: number }>,
    paymentMethod?: PaymentMethod,
    editingTransactionId?: string | null
  ) => Promise<Transaction>;
  addExpense: (category: ExpenseCategory, amount: number, note: string, targetDate?: string) => Promise<Expense>;
  removeExpense: (expenseId: string) => Promise<void>;
  resetDemoData: () => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
  editingTransaction: Transaction | null;
  setEditingTransaction: (tx: Transaction | null) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialLocalState(): LocalStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalStoreState;
      if (parsed && Array.isArray(parsed.operationalDays) && parsed.operationalDays.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data if storage corrupted
  }
  return createSeedLocalState();
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LocalStoreState>(() => loadInitialLocalState());
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist local mode state
  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore quota errors
      }
    }
  }, [state]);

  const refreshFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await fetchAllDataFromSupabase();
      if (data.operationalDays.length === 0) {
        setIsLoading(false);
        return;
      }
      const openDay = data.operationalDays.find((d) => d.status === 'open') ?? data.operationalDays[0];
      setState((prev) => ({
        ...prev,
        activeDayId: openDay.id,
        operationalDays: data.operationalDays,
        products: data.products,
        openingStocks: data.openingStocks,
        transactions: data.transactions,
        expenses: data.expenses,
        stockBatches: data.stockBatches,
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat data Supabase';
      pushToast('error', msg);
    } finally {
      setIsLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    if (isSupabaseConfigured) {
      void refreshFromSupabase();
    }
  }, [refreshFromSupabase]);

  const activeDay = useMemo(() => {
    return (
      state.operationalDays.find((d) => d.id === state.activeDayId) ??
      state.operationalDays[0]
    );
  }, [state.operationalDays, state.activeDayId]);

  const getRemainingStockForProduct = useCallback(
    (productId: string): number | null => {
      const product = state.products.find((p) => p.id === productId);
      if (!product || !product.stock_key) return null;
      const entry = state.openingStocks.find(
        (s) => s.operational_day_id === activeDay.id && s.product_id === productId
      );
      return entry ? entry.qty_remaining : 0;
    },
    [state.products, state.openingStocks, activeDay.id]
  );

  const activeChickenStock = useMemo<ChickenStockSummary>(() => {
    const summary: ChickenStockSummary = {
      dada: 0,
      paha_atas: 0,
      paha_bawah: 0,
      sayap: 0,
      total: 0,
    };
    for (const product of state.products) {
      if (!product.stock_key) continue;
      const entry = state.openingStocks.find(
        (s) => s.operational_day_id === activeDay.id && s.product_id === product.id
      );
      summary[product.stock_key] = entry ? entry.qty_remaining : 0;
    }
    summary.total = summary.dada + summary.paha_atas + summary.paha_bawah + summary.sayap;
    return summary;
  }, [state.products, state.openingStocks, activeDay.id]);

  const activeTransactions = useMemo(
    () => state.transactions.filter((t) => t.operational_day_id === activeDay.id),
    [state.transactions, activeDay.id]
  );

  const activeExpenses = useMemo(
    () => state.expenses.filter((e) => e.operational_day_id === activeDay.id),
    [state.expenses, activeDay.id]
  );

  const activeBatches = useMemo(
    () => state.stockBatches.filter((b) => b.operational_day_id === activeDay.id),
    [state.stockBatches, activeDay.id]
  );

  const getRecapFor = useCallback(
    (period: RecapPeriod, dateKey: string): FinancialRecap => {
      const matchingDays = state.operationalDays.filter((day) => {
        if (period === 'harian') return day.business_date === dateKey;
        if (period === 'mingguan') return isWithinDays(day.business_date, dateKey, 7);
        return isSameMonth(day.business_date, dateKey);
      });
      const dayIds = new Set(matchingDays.map((d) => d.id));

      const txs = state.transactions.filter((t) => dayIds.has(t.operational_day_id));
      const exps = state.expenses.filter((e) => dayIds.has(e.operational_day_id));
      const batches = state.stockBatches.filter((b) => dayIds.has(b.operational_day_id));

      const totalSales = txs.reduce((sum, t) => sum + t.total_amount, 0);
      const itemMap = new Map<string, { product_id: string; name: string; qty: number; subtotal: number }>();
      let totalPortions = 0;

      for (const tx of txs) {
        for (const item of tx.items) {
          totalPortions += item.qty;
          const product = state.products.find((p) => p.id === item.product_id);
          const name = item.product_name ?? product?.name ?? 'Menu';
          const existing = itemMap.get(item.product_id);
          if (existing) {
            existing.qty += item.qty;
            existing.subtotal += item.subtotal;
          } else {
            itemMap.set(item.product_id, {
              product_id: item.product_id,
              name,
              qty: item.qty,
              subtotal: item.subtotal,
            });
          }
        }
      }

      const soldItems = Array.from(itemMap.values()).sort((a, b) => b.subtotal - a.subtotal);

      const chickenCapital = batches.reduce((sum, b) => sum + b.chicken_capital, 0);
      const wholeChickenQty = batches.reduce((sum, b) => sum + b.whole_chicken_qty, 0);
      let ingredientsCapital = 0;
      let packagingCapital = 0;

      for (const batch of batches) {
        for (const m of batch.materials) {
          if (m.group_name === 'bahan_baku') {
            ingredientsCapital += m.amount;
          } else {
            packagingCapital += m.amount;
          }
        }
      }

      const totalCapital = chickenCapital + ingredientsCapital + packagingCapital;
      const grossProfit = totalSales - totalCapital;

      let routineExpenses = 0;
      let unexpectedExpenses = 0;
      for (const exp of exps) {
        if (exp.category === 'tak_terduga') {
          unexpectedExpenses += exp.amount;
        } else {
          routineExpenses += exp.amount;
        }
      }
      const totalExpenses = routineExpenses + unexpectedExpenses;
      const netProfit = totalSales - totalCapital - totalExpenses;

      const label =
        period === 'harian'
          ? dateKey === activeDay.business_date
            ? `Hari Ini (${formatDateShortBadge(dateKey)})`
            : formatDateShortBadge(dateKey)
          : period === 'mingguan'
          ? '7 Hari Terakhir'
          : `Bulan ${dateKey.slice(0, 7)}`;

      return {
        label,
        dateKey,
        totalSales,
        transactionCount: txs.length,
        totalPortions,
        chickenCapital,
        wholeChickenQty,
        ingredientsCapital,
        packagingCapital,
        totalCapital,
        grossProfit,
        routineExpenses,
        unexpectedExpenses,
        totalExpenses,
        netProfit,
        soldItems,
      };
    },
    [state.operationalDays, state.transactions, state.expenses, state.stockBatches, state.products, activeDay.business_date]
  );

  const switchDay = useCallback(
    async (newDate: string) => {
      const previousState = state;
      const existingDay = state.operationalDays.find((d) => d.business_date === newDate);
      const currentDayId = activeDay.id;
      const carriedStocks = state.openingStocks.filter((s) => s.operational_day_id === currentDayId);

      // Optimistic update
      const tempDayId = existingDay?.id ?? makeId('day');
      setState((prev) => {
        const updatedDays = prev.operationalDays.map((d) =>
          d.id === currentDayId
            ? { ...d, status: 'closed' as const, closed_at: d.closed_at ?? new Date().toISOString() }
            : d.business_date === newDate
            ? { ...d, status: 'open' as const, closed_at: null }
            : d
        );
        if (!existingDay) {
          updatedDays.unshift({
            id: tempDayId,
            business_date: newDate,
            status: 'open',
            opened_at: createTimestampForDate(newDate),
            closed_at: null,
          });
        }
        updatedDays.sort((a, b) => b.business_date.localeCompare(a.business_date));

        const alreadyHasStock = prev.openingStocks.some((s) => s.operational_day_id === tempDayId);
        const nextStocks = alreadyHasStock
          ? prev.openingStocks
          : [
              ...prev.openingStocks,
              ...carriedStocks.map((s) => ({
                id: makeId('os'),
                operational_day_id: tempDayId,
                product_id: s.product_id,
                qty_initial: s.qty_remaining,
                qty_remaining: s.qty_remaining,
                updated_at: createTimestampForDate(newDate),
              })),
            ];

        return {
          ...prev,
          activeDayId: tempDayId,
          isNewDayBanner: true,
          operationalDays: updatedDays,
          openingStocks: nextStocks,
        };
      });
      setEditingTransaction(null);

      if (isSupabaseConfigured) {
        setIsSyncing(true);
        try {
          await rpcStartNewOperationalDay(currentDayId, newDate);
          await refreshFromSupabase();
        } catch (err) {
          setState(previousState);
          const msg = err instanceof Error ? err.message : 'Gagal mengganti hari di Supabase';
          pushToast('error', msg);
          throw err;
        } finally {
          setIsSyncing(false);
        }
      }

      pushToast('success', `Hari operasional aktif: ${newDate}`);
    },
    [state, activeDay.id, refreshFromSupabase, pushToast]
  );

  const saveOpeningStock = useCallback(
    async (
      wholeChickenQty: number,
      chickenCapital: number,
      materials: MaterialDraftInput[]
    ): Promise<SavedStockConfirmation> => {
      const breakdown = calculateChickenBreakdown(wholeChickenQty);
      const nonEmptyMaterials = materials.filter((m) => m.qty > 0 || m.amount > 0);
      const materialsCapital = nonEmptyMaterials.reduce((sum, m) => sum + m.amount, 0);
      const totalCapital = chickenCapital + materialsCapital;

      if (wholeChickenQty <= 0 && materialsCapital <= 0 && nonEmptyMaterials.length === 0) {
        throw new Error('Isi jumlah ayam atau bahan baku terlebih dahulu');
      }

      const previousState = state;
      const batchId = makeId('batch');
      const nowIso = createTimestampForDate(activeDay.business_date);

      const materialEntries: StockMaterialEntry[] = nonEmptyMaterials.map((m) => ({
        id: makeId('mat'),
        stock_batch_id: batchId,
        operational_day_id: activeDay.id,
        material_key: m.material_key,
        name: m.name,
        unit: m.unit,
        group_name: m.group_name,
        qty: m.qty,
        amount: m.amount,
        created_at: nowIso,
      }));

      // Optimistic update
      setState((prev) => {
        const nextStocks = [...prev.openingStocks];
        if (wholeChickenQty > 0) {
          for (const product of prev.products) {
            if (!product.stock_key) continue;
            const addQty = breakdown[product.stock_key];
            const idx = nextStocks.findIndex(
              (s) => s.operational_day_id === activeDay.id && s.product_id === product.id
            );
            if (idx >= 0) {
              nextStocks[idx] = {
                ...nextStocks[idx],
                qty_initial: nextStocks[idx].qty_initial + addQty,
                qty_remaining: nextStocks[idx].qty_remaining + addQty,
                updated_at: nowIso,
              };
            } else {
              nextStocks.push({
                id: makeId('os'),
                operational_day_id: activeDay.id,
                product_id: product.id,
                qty_initial: addQty,
                qty_remaining: addQty,
                updated_at: nowIso,
              });
            }
          }
        }

        const newBatch: StockBatch = {
          id: batchId,
          operational_day_id: activeDay.id,
          whole_chicken_qty: wholeChickenQty,
          chicken_capital: chickenCapital,
          materials_capital: materialsCapital,
          total_capital: totalCapital,
          created_at: nowIso,
          materials: materialEntries,
        };

        return {
          ...prev,
          openingStocks: nextStocks,
          stockBatches: [newBatch, ...prev.stockBatches],
        };
      });

      if (isSupabaseConfigured) {
        setIsSyncing(true);
        try {
          await rpcRecordOpeningStock(
            activeDay.id,
            wholeChickenQty,
            chickenCapital,
            nonEmptyMaterials
          );
          await refreshFromSupabase();
        } catch (err) {
          setState(previousState);
          const msg = err instanceof Error ? err.message : 'Gagal menyimpan stok awal';
          pushToast('error', msg);
          throw err;
        } finally {
          setIsSyncing(false);
        }
      }

      return {
        totalCapital,
        wholeChickenQty,
        breakdown,
        materialsCapital,
      };
    },
    [state, activeDay.id, activeDay.business_date, refreshFromSupabase, pushToast]
  );

  const saveTransaction = useCallback(
    async (
      items: Array<{ product_id: string; qty: number }>,
      paymentMethod: PaymentMethod = 'tunai',
      editingTransactionId?: string | null
    ): Promise<Transaction> => {
      const validItems = items.filter((i) => i.qty > 0);
      if (validItems.length === 0) {
        throw new Error('Pilih minimal 1 menu untuk disimpan');
      }

      const previousState = state;
      const nowIso = createTimestampForDate(activeDay.business_date);
      const txId = editingTransactionId ?? makeId('tx');

      // Validate stock locally first for instant optimistic feedback
      const existingTx = editingTransactionId
        ? state.transactions.find((t) => t.id === editingTransactionId)
        : undefined;

      for (const reqItem of validItems) {
        const product = state.products.find((p) => p.id === reqItem.product_id);
        if (!product) throw new Error('Produk tidak ditemukan');
        if (product.stock_key) {
          const stockRow = state.openingStocks.find(
            (s) => s.operational_day_id === activeDay.id && s.product_id === product.id
          );
          const restoredQty =
            existingTx?.items.find((i) => i.product_id === product.id)?.qty ?? 0;
          const available = (stockRow?.qty_remaining ?? 0) + restoredQty;
          if (reqItem.qty > available) {
            throw new Error(`Stok ${product.name} tidak cukup (sisa: ${available} ptg)`);
          }
        }
      }

      const builtItems = validItems.map((req) => {
        const product = state.products.find((p) => p.id === req.product_id)!;
        return {
          id: makeId('ti'),
          transaction_id: txId,
          product_id: product.id,
          product_name: product.name,
          qty: req.qty,
          unit_price: product.price,
          subtotal: product.price * req.qty,
        };
      });
      const totalAmount = builtItems.reduce((sum, i) => sum + i.subtotal, 0);

      const savedTx: Transaction = {
        id: txId,
        operational_day_id: activeDay.id,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        created_at: existingTx?.created_at ?? nowIso,
        items: builtItems,
      };

      // Optimistic state update
      setState((prev) => {
        const nextStocks = prev.openingStocks.map((s) => ({ ...s }));
        if (existingTx) {
          for (const oldItem of existingTx.items) {
            const p = prev.products.find((pr) => pr.id === oldItem.product_id);
            if (!p?.stock_key) continue;
            const idx = nextStocks.findIndex(
              (s) => s.operational_day_id === activeDay.id && s.product_id === oldItem.product_id
            );
            if (idx >= 0) {
              nextStocks[idx].qty_remaining += oldItem.qty;
            }
          }
        }
        for (const newItem of builtItems) {
          const p = prev.products.find((pr) => pr.id === newItem.product_id);
          if (!p?.stock_key) continue;
          const idx = nextStocks.findIndex(
            (s) => s.operational_day_id === activeDay.id && s.product_id === newItem.product_id
          );
          if (idx >= 0) {
            nextStocks[idx].qty_remaining = Math.max(0, nextStocks[idx].qty_remaining - newItem.qty);
            nextStocks[idx].updated_at = nowIso;
          }
        }

        const nextTransactions = existingTx
          ? prev.transactions.map((t) => (t.id === existingTx.id ? savedTx : t))
          : [savedTx, ...prev.transactions];

        return {
          ...prev,
          isNewDayBanner: false,
          openingStocks: nextStocks,
          transactions: nextTransactions,
        };
      });

      if (isSupabaseConfigured) {
        setIsSyncing(true);
        try {
          if (editingTransactionId) {
            await rpcUpdatePosTransaction(editingTransactionId, paymentMethod, validItems);
          } else {
            await rpcCreatePosTransaction(activeDay.id, paymentMethod, validItems);
          }
          await refreshFromSupabase();
        } catch (err) {
          setState(previousState);
          const msg = err instanceof Error ? err.message : 'Gagal menyimpan transaksi ke Supabase';
          pushToast('error', msg);
          throw err;
        } finally {
          setIsSyncing(false);
        }
      }

      setEditingTransaction(null);
      return savedTx;
    },
    [state, activeDay.id, activeDay.business_date, refreshFromSupabase, pushToast]
  );

  const addExpense = useCallback(
    async (
      category: ExpenseCategory,
      amount: number,
      note: string,
      targetDate?: string
    ): Promise<Expense> => {
      if (amount <= 0) {
        throw new Error('Nominal pengeluaran harus lebih dari Rp 0');
      }

      const previousState = state;
      const day =
        (targetDate && state.operationalDays.find((d) => d.business_date === targetDate)) ||
        activeDay;

      const tempExpense: Expense = {
        id: makeId('exp'),
        operational_day_id: day.id,
        category,
        amount,
        note: note.trim(),
        created_at: createTimestampForDate(day.business_date),
      };

      setState((prev) => ({
        ...prev,
        expenses: [tempExpense, ...prev.expenses],
      }));

      if (isSupabaseConfigured) {
        setIsSyncing(true);
        try {
          await insertExpenseSupabase({
            operational_day_id: day.id,
            category,
            amount,
            note: note.trim(),
          });
          await refreshFromSupabase();
        } catch (err) {
          setState(previousState);
          const msg = err instanceof Error ? err.message : 'Gagal menyimpan pengeluaran';
          pushToast('error', msg);
          throw err;
        } finally {
          setIsSyncing(false);
        }
      }

      return tempExpense;
    },
    [state, activeDay, refreshFromSupabase, pushToast]
  );

  const removeExpense = useCallback(
    async (expenseId: string) => {
      const previousState = state;
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== expenseId),
      }));

      if (isSupabaseConfigured) {
        setIsSyncing(true);
        try {
          await deleteExpenseSupabase(expenseId);
          await refreshFromSupabase();
        } catch (err) {
          setState(previousState);
          const msg = err instanceof Error ? err.message : 'Gagal menghapus pengeluaran';
          pushToast('error', msg);
          return;
        } finally {
          setIsSyncing(false);
        }
      }
      pushToast('info', 'Catatan pengeluaran dihapus');
    },
    [state, refreshFromSupabase, pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedLocalState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast('info', 'Data contoh direset');
  }, [pushToast]);

  const value: StoreContextValue = {
    isLoading,
    isSyncing,
    isSupabaseMode: isSupabaseConfigured,
    activeDay,
    isNewDayBanner: state.isNewDayBanner,
    operationalDays: state.operationalDays,
    products: state.products,
    activeChickenStock,
    activeTransactions,
    activeExpenses,
    activeBatches,
    getRemainingStockForProduct,
    getRecapFor,
    switchDay,
    saveOpeningStock,
    saveTransaction,
    addExpense,
    removeExpense,
    resetDemoData,
    toasts,
    pushToast,
    dismissToast,
    editingTransaction,
    setEditingTransaction,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus digunakan di dalam StoreProvider');
  return ctx;
}

export { MATERIAL_DEFINITIONS };
