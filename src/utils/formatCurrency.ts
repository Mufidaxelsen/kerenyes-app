/**
 * Format angka menjadi mata uang Rupiah tanpa desimal.
 * Contoh: 669000 -> "Rp 669.000", 0 -> "Rp 0", -25000 -> "-Rp 25.000"
 */
export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.abs(safe));
  return safe < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Format angka biasa dengan pemisah ribuan titik Indonesia.
 * Contoh: 300000 -> "300.000"
 */
export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Parse string angka input menjadi integer non-negatif.
 */
export function parseCurrencyInput(raw: string): number {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}
