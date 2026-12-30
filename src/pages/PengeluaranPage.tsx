import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bike, Save, Trash2, Wrench, Zap } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PageSkeleton } from '../components/LoadingSkeleton';
import { ExpenseSavedModal } from '../components/modals/ExpenseSavedModal';
import { useStore } from '../context/StoreContext';
import type { Expense, ExpenseCategory } from '../types';
import { formatTimeWIB } from '../utils/date';
import { formatCurrency, parseCurrencyInput } from '../utils/formatCurrency';

const CATEGORIES: Array<{
  key: ExpenseCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { key: 'listrik', label: 'Listrik', icon: Zap },
  { key: 'bensin', label: 'Bensin Motor', icon: Bike },
  { key: 'tak_terduga', label: 'Tak Terduga', icon: Wrench },
];

const QUICK_AMOUNTS = [15000, 25000, 50000, 100000];

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  listrik: 'Listrik',
  bensin: 'Bensin Motor',
  tak_terduga: 'Tak Terduga',
};

export const PengeluaranPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLoading, activeDay, activeExpenses, addExpense, removeExpense, pushToast } =
    useStore();

  const [category, setCategory] = useState<ExpenseCategory>('listrik');
  const [amount, setAmount] = useState<number>(25000);
  const [note, setNote] = useState<string>('');
  const [expenseDate, setExpenseDate] = useState<string>(activeDay.business_date);
  const [saving, setSaving] = useState(false);
  const [savedExpense, setSavedExpense] = useState<Expense | null>(null);

  React.useEffect(() => {
    setExpenseDate(activeDay.business_date);
  }, [activeDay.business_date]);

  const totalToday = activeExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      pushToast('error', 'Nominal pengeluaran harus lebih dari Rp 0');
      return;
    }
    setSaving(true);
    try {
      const saved = await addExpense(category, amount, note, expenseDate);
      setSavedExpense(saved);
      setNote('');
    } catch (err) {
      if (err instanceof Error) {
        pushToast('error', err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell title="Catat Pengeluaran" subtitle="Cabang Pinang Ranti">
      {isLoading ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-4">
          {/* Form Pengeluaran */}
          <form
            onSubmit={(e) => void handleSave(e)}
            className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4"
          >
            <div>
              <h2 className="text-[20px] font-bold text-[#141413] leading-tight">
                Pilih Jenis Pengeluaran
              </h2>
              <p className="text-[13px] text-[#6E6C65] mt-0.5">
                Catat biaya rutin atau pengeluaran mendadak
              </p>
            </div>

            {/* 3-Column Category Selector */}
            <div className="grid grid-cols-3 gap-2.5">
              {CATEGORIES.map(({ key, label, icon: Icon }) => {
                const isSelected = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={`rounded-2xl px-2 py-4 flex flex-col items-center justify-center gap-2 border-2 transition active:scale-[0.97] ${
                      isSelected
                        ? 'bg-[#FFF9DC] border-[#FFD414] shadow-[0_0_0_1px_#141413]'
                        : 'bg-white border-[#E7E5DE] hover:bg-[#F7F7F5]'
                    }`}
                  >
                    <Icon className="w-6 h-6 text-[#141413] stroke-[2.2]" />
                    <span className="text-[12px] font-bold text-[#141413] text-center leading-tight">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Nominal Cepat */}
            <div>
              <div className="text-[13px] font-bold text-[#141413] mb-2">
                Nominal Cepat
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {QUICK_AMOUNTS.map((preset) => {
                  const isActive = amount === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(preset)}
                      className={`h-[46px] rounded-2xl font-num text-[14.5px] font-bold transition ${
                        isActive
                          ? 'bg-[#141413] text-[#FFD414]'
                          : 'bg-[#F4F3EF] text-[#141413] hover:bg-[#EAE8E1]'
                      }`}
                    >
                      {formatCurrency(preset)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nominal Input */}
            <div>
              <label
                htmlFor="expense-amount-input"
                className="block text-[13px] font-bold text-[#141413] mb-1.5"
              >
                Nominal Pengeluaran
              </label>
              <div className="flex items-center h-[54px] rounded-2xl bg-white border border-[#DFDDD6] px-4 focus-within:ring-2 focus-within:ring-[#FFD414]">
                <span className="text-[16px] font-bold text-[#6E6C65] mr-3">Rp</span>
                <input
                  id="expense-amount-input"
                  type="text"
                  inputMode="numeric"
                  value={amount === 0 ? '' : String(amount)}
                  placeholder="0"
                  onChange={(e) => setAmount(parseCurrencyInput(e.target.value))}
                  className="w-full font-num text-[21px] font-bold text-[#141413] bg-transparent focus:outline-none"
                />
              </div>
            </div>

            {/* Catatan Singkat */}
            <div>
              <label
                htmlFor="expense-note-input"
                className="block text-[13px] font-bold text-[#141413] mb-1.5"
              >
                Catatan Singkat (Opsional)
              </label>
              <input
                id="expense-note-input"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Token listrik / bensin ambil stok"
                className="w-full h-[50px] rounded-2xl bg-white border border-[#DFDDD6] px-4 text-[14px] font-medium text-[#141413] placeholder:text-[#9A978F] focus:outline-none focus:ring-2 focus:ring-[#FFD414]"
              />
            </div>

            {/* Tanggal Operasional */}
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE]">
              <label htmlFor="expense-date-input" className="text-[12.5px] font-semibold text-[#6E6C65]">
                Tanggal Catatan
              </label>
              <input
                id="expense-date-input"
                type="date"
                value={expenseDate}
                onChange={(e) => e.target.value && setExpenseDate(e.target.value)}
                className="font-num text-[13px] font-bold text-[#141413] bg-transparent focus:outline-none cursor-pointer"
              />
            </div>

            <button
              type="submit"
              disabled={saving || amount <= 0}
              className="w-full h-[54px] rounded-2xl bg-[#FFD414] text-[#141413] text-[15.5px] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#F5C800] active:scale-[0.98] transition disabled:opacity-50"
            >
              <Save className="w-[18px] h-[18px] stroke-[2.3]" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Pengeluaran'}</span>
            </button>
          </form>

          {/* Pengeluaran Hari Ini List */}
          <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-bold text-[#141413]">
                Pengeluaran Hari Ini
              </h3>
              <span className="font-num text-[14.5px] font-bold text-[#B91C1C]">
                {formatCurrency(totalToday)}
              </span>
            </div>

            {activeExpenses.length === 0 ? (
              <div className="rounded-2xl bg-[#F7F7F5] py-5 px-4 text-center text-[13px] text-[#6E6C65]">
                Belum ada pengeluaran tercatat hari ini.
              </div>
            ) : (
              <div className="divide-y divide-[#ECEAE4]">
                {activeExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#141413]">
                        {CATEGORY_LABELS[exp.category]}
                      </div>
                      <div className="text-[12px] font-medium text-[#6E6C65] truncate">
                        {exp.note || 'Tanpa catatan'} · {formatTimeWIB(exp.created_at)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-num text-[14.5px] font-bold text-[#B91C1C]">
                        {formatCurrency(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void removeExpense(exp.id)}
                        className="p-1.5 rounded-lg text-[#6E6C65] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition"
                        aria-label={`Hapus pengeluaran ${CATEGORY_LABELS[exp.category]}`}
                      >
                        <Trash2 className="w-4 h-4 stroke-[2]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <ExpenseSavedModal
        open={Boolean(savedExpense)}
        expense={savedExpense}
        onClose={() => setSavedExpense(null)}
        onGoToFinance={() => {
          setSavedExpense(null);
          navigate('/keuangan');
        }}
        onAddAnother={() => {
          setSavedExpense(null);
          setAmount(25000);
          setNote('');
        }}
      />
    </AppShell>
  );
};
