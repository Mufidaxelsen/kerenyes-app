import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Save } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StockSavedModal } from '../components/modals/StockSavedModal';
import { MATERIAL_DEFINITIONS, useStore } from '../context/StoreContext';
import { calculateChickenBreakdown } from '../services/seedData';
import type { SavedStockConfirmation } from '../types';
import { formatCurrency, parseCurrencyInput } from '../utils/formatCurrency';

interface MaterialDraft {
  qty: number;
  amount: number;
}

function createDefaultMaterialsDraft(): Record<string, MaterialDraft> {
  const map: Record<string, MaterialDraft> = {};
  for (const def of MATERIAL_DEFINITIONS) {
    map[def.material_key] = {
      qty: def.default_qty,
      amount: def.default_amount,
    };
  }
  return map;
}

function createZeroMaterialsDraft(): Record<string, MaterialDraft> {
  const map: Record<string, MaterialDraft> = {};
  for (const def of MATERIAL_DEFINITIONS) {
    map[def.material_key] = { qty: 0, amount: 0 };
  }
  return map;
}

export const StokAwalPage: React.FC = () => {
  const navigate = useNavigate();
  const { saveOpeningStock, pushToast } = useStore();

  const [wholeChickenQty, setWholeChickenQty] = useState<number>(6);
  const [chickenCapital, setChickenCapital] = useState<number>(300000);
  const [materials, setMaterials] = useState<Record<string, MaterialDraft>>(() =>
    createDefaultMaterialsDraft()
  );
  const [saving, setSaving] = useState(false);
  const [savedModalData, setSavedModalData] = useState<SavedStockConfirmation | null>(null);

  const breakdown = useMemo(
    () => calculateChickenBreakdown(wholeChickenQty),
    [wholeChickenQty]
  );

  const materialsSubtotal = useMemo(
    () => Object.values(materials).reduce((sum, item) => sum + (item.amount || 0), 0),
    [materials]
  );

  const totalCapital = chickenCapital + materialsSubtotal;

  const updateMaterial = (key: string, patch: Partial<MaterialDraft>) => {
    setMaterials((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const handleSave = async () => {
    if (wholeChickenQty <= 0 && materialsSubtotal <= 0) {
      pushToast('error', 'Masukkan jumlah ayam atau modal bahan baku terlebih dahulu');
      return;
    }
    setSaving(true);
    try {
      const payload = MATERIAL_DEFINITIONS.map((def) => ({
        material_key: def.material_key,
        name: def.name,
        unit: def.unit,
        group_name: def.group_name,
        qty: materials[def.material_key]?.qty ?? 0,
        amount: materials[def.material_key]?.amount ?? 0,
      }));
      const confirmation = await saveOpeningStock(
        wholeChickenQty,
        chickenCapital,
        payload
      );
      setSavedModalData(confirmation);
      // Reset form to 0 matching 2b reference description
      setWholeChickenQty(0);
      setChickenCapital(0);
      setMaterials(createZeroMaterialsDraft());
    } catch (err) {
      if (err instanceof Error) {
        pushToast('error', err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const bottomBar = (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-[11.5px] font-semibold text-[#6E6C65]">
          Total Modal Awal
        </div>
        <div className="font-num text-[21px] font-bold text-[#141413] leading-tight">
          {formatCurrency(totalCapital)}
        </div>
      </div>

      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={saving || totalCapital <= 0}
        className="h-[50px] px-5 rounded-2xl bg-[#FFD414] text-[#141413] text-[15px] font-bold inline-flex items-center gap-2 hover:bg-[#F5C800] active:scale-[0.98] transition disabled:bg-[#EAE8E1] disabled:text-[#8A877F]"
      >
        <Save className="w-4 h-4 stroke-[2.4]" />
        <span>{saving ? 'Menyimpan...' : 'Simpan Stok'}</span>
      </button>
    </div>
  );

  return (
    <AppShell
      title="Stok Awal"
      subtitle="Cabang Pinang Ranti"
      bottomActionBar={bottomBar}
    >
      <div className="space-y-4">
        {/* Pembelian Ayam Utuh */}
        <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[19px] font-bold text-[#141413] leading-tight">
                Pembelian Ayam Utuh
              </h2>
              <p className="text-[13px] text-[#6E6C65] mt-1 leading-snug">
                1 ekor otomatis dipecah jadi 9 potong
              </p>
            </div>
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#FFF9DC] border border-[#FFD414] text-[#141413] text-[11px] font-bold text-center leading-tight">
              1 Ekor = 9
              <br />
              Potong
            </span>
          </div>

          {/* Stepper Jumlah Ayam */}
          <div className="mt-4 rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE] p-3 flex items-center justify-between gap-3">
            <span className="text-[14.5px] font-bold text-[#141413] leading-tight">
              Jumlah Ayam (Ekor)
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setWholeChickenQty((q) => Math.max(0, q - 1))}
                className="w-11 h-11 rounded-xl bg-white border border-[#E2E0D8] flex items-center justify-center text-[#141413] hover:bg-[#F1EFE9] active:scale-95 transition"
                aria-label="Kurangi jumlah ayam"
              >
                <Minus className="w-4 h-4 stroke-[2.6]" />
              </button>
              <input
                type="number"
                min={0}
                value={wholeChickenQty}
                onChange={(e) =>
                  setWholeChickenQty(Math.max(0, parseInt(e.target.value || '0', 10)))
                }
                className="w-14 h-11 rounded-xl bg-white border border-[#E2E0D8] text-center font-num text-[18px] font-bold text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#FFD414]"
                aria-label="Jumlah ayam dalam ekor"
              />
              <button
                type="button"
                onClick={() => setWholeChickenQty((q) => q + 1)}
                className="w-11 h-11 rounded-xl bg-[#FFD414] flex items-center justify-center text-[#141413] hover:bg-[#F5C800] active:scale-95 transition"
                aria-label="Tambah jumlah ayam"
              >
                <Plus className="w-4 h-4 stroke-[2.6]" />
              </button>
            </div>
          </div>

          {/* Uang Modal Ayam */}
          <div className="mt-4">
            <label
              htmlFor="chicken-capital-input"
              className="block text-[13px] font-bold text-[#141413] mb-1.5"
            >
              Uang Modal Ayam (Rp)
            </label>
            <div className="flex items-center h-[52px] rounded-2xl bg-white border border-[#DFDDD6] px-4 focus-within:ring-2 focus-within:ring-[#FFD414]">
              <span className="text-[16px] font-bold text-[#6E6C65] mr-3">Rp</span>
              <input
                id="chicken-capital-input"
                type="text"
                inputMode="numeric"
                value={chickenCapital === 0 ? '' : String(chickenCapital)}
                placeholder="0"
                onChange={(e) => setChickenCapital(parseCurrencyInput(e.target.value))}
                className="w-full font-num text-[20px] font-bold text-[#141413] bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {/* Hasil Breakdown Otomatis */}
          <div className="mt-4 rounded-2xl bg-[#FFF9DC] border border-[#F5D23B] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[13.5px] font-bold text-[#141413]">
                Hasil Breakdown Otomatis
              </span>
              <span className="font-num text-[14px] font-bold text-[#141413]">
                Total: {breakdown.total} potong
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Dada (×3)', value: breakdown.dada },
                { label: 'Paha Bawah (×2)', value: breakdown.paha_bawah },
                { label: 'Paha Atas (×2)', value: breakdown.paha_atas },
                { label: 'Sayap (×2)', value: breakdown.sayap },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white rounded-xl px-3 py-2 flex items-center justify-between border border-[#EFE3AE]"
                >
                  <span className="text-[12px] font-semibold text-[#4B4942]">
                    {item.label}
                  </span>
                  <span className="font-num text-[14px] font-bold text-[#141413]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bahan Baku & Kemasan */}
        <section className="rounded-[24px] bg-white border border-[#E7E5DE] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[19px] font-bold text-[#141413] leading-tight">
                Bahan Baku & Kemasan
              </h2>
              <p className="text-[12.5px] text-[#6E6C65] mt-0.5">
                Catat stok & modal bahan harian
              </p>
            </div>
            <span className="font-num px-3 py-1 rounded-full bg-[#F4F3EF] text-[#141413] text-[12px] font-bold shrink-0">
              {formatCurrency(materialsSubtotal)}
            </span>
          </div>

          <div className="space-y-3">
            {MATERIAL_DEFINITIONS.map((def) => {
              const draft = materials[def.material_key] ?? { qty: 0, amount: 0 };
              return (
                <div
                  key={def.material_key}
                  className="rounded-2xl bg-[#F7F7F5] border border-[#E7E5DE] p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#141413] leading-snug truncate">
                        {def.name}
                      </div>
                      <div className="text-[11.5px] font-medium text-[#6E6C65]">
                        Satuan: {def.unit}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateMaterial(def.material_key, {
                            qty: Math.max(0, draft.qty - 1),
                          })
                        }
                        className="w-9 h-9 rounded-xl bg-white border border-[#E2E0D8] flex items-center justify-center text-[#141413] hover:bg-[#F1EFE9] active:scale-95 transition"
                        aria-label={`Kurangi ${def.name}`}
                      >
                        <Minus className="w-3.5 h-3.5 stroke-[2.6]" />
                      </button>
                      <span className="w-8 text-center font-num text-[15px] font-bold text-[#141413]">
                        {draft.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateMaterial(def.material_key, {
                            qty: draft.qty + 1,
                          })
                        }
                        className="w-9 h-9 rounded-xl bg-[#FFD414] flex items-center justify-center text-[#141413] hover:bg-[#F5C800] active:scale-95 transition"
                        aria-label={`Tambah ${def.name}`}
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11.5px] font-semibold text-[#5E5C56] leading-tight">
                      Modal {def.name}
                    </span>
                    <div className="flex items-center h-[38px] w-[158px] shrink-0 rounded-xl bg-white border border-[#E2E0D8] px-2.5 focus-within:ring-2 focus-within:ring-[#FFD414]">
                      <span className="text-[12px] font-bold text-[#6E6C65] mr-2">Rp</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={draft.amount === 0 ? '' : String(draft.amount)}
                        placeholder="0"
                        onChange={(e) =>
                          updateMaterial(def.material_key, {
                            amount: parseCurrencyInput(e.target.value),
                          })
                        }
                        className="w-full text-right font-num text-[13.5px] font-bold text-[#141413] bg-transparent focus:outline-none"
                        aria-label={`Modal ${def.name}`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <StockSavedModal
        open={Boolean(savedModalData)}
        data={savedModalData}
        onClose={() => setSavedModalData(null)}
        onGoToCashier={() => {
          setSavedModalData(null);
          navigate('/kasir');
        }}
        onGoToFinance={() => {
          setSavedModalData(null);
          navigate('/keuangan');
        }}
      />
    </AppShell>
  );
};
