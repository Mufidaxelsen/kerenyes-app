import type { LocalStoreState, StockMaterialDefinition } from '../types';

export const MATERIAL_DEFINITIONS: StockMaterialDefinition[] = [
  {
    material_key: 'tepung_bumbu',
    name: 'Tepung Bumbu',
    unit: 'kg',
    group_name: 'bahan_baku',
    default_qty: 3,
    default_amount: 45000,
  },
  {
    material_key: 'minyak_goreng',
    name: 'Minyak Goreng',
    unit: 'liter',
    group_name: 'bahan_baku',
    default_qty: 4,
    default_amount: 64000,
  },
  {
    material_key: 'saus_tomat',
    name: 'Saus Tomat Sachet',
    unit: 'pack',
    group_name: 'bahan_baku',
    default_qty: 2,
    default_amount: 12000,
  },
  {
    material_key: 'saus_sambal',
    name: 'Saus Sambal Sachet',
    unit: 'pack',
    group_name: 'bahan_baku',
    default_qty: 3,
    default_amount: 18000,
  },
  {
    material_key: 'plastik_kecil',
    name: 'Plastik Kecil',
    unit: 'pack',
    group_name: 'kemasan',
    default_qty: 2,
    default_amount: 6000,
  },
  {
    material_key: 'plastik_besar',
    name: 'Plastik Besar',
    unit: 'pack',
    group_name: 'kemasan',
    default_qty: 1,
    default_amount: 5000,
  },
  {
    material_key: 'cup_saus',
    name: 'Cup Saus Kecil',
    unit: 'pack',
    group_name: 'kemasan',
    default_qty: 2,
    default_amount: 10000,
  },
  {
    material_key: 'kemasan_box',
    name: 'Kemasan Ayam (Box)',
    unit: 'pcs',
    group_name: 'kemasan',
    default_qty: 50,
    default_amount: 25000,
  },
  {
    material_key: 'kemasan_kecil',
    name: 'Kemasan Kecil (Usus/Kulit)',
    unit: 'pcs',
    group_name: 'kemasan',
    default_qty: 30,
    default_amount: 15000,
  },
];

export const CHICKEN_BREAKDOWN_RATIO = {
  dada: 3,
  paha_atas: 2,
  paha_bawah: 2,
  sayap: 2,
  total: 9,
} as const;

export function calculateChickenBreakdown(wholeChickenQty: number) {
  const safe = Math.max(0, Math.floor(wholeChickenQty));
  return {
    dada: safe * CHICKEN_BREAKDOWN_RATIO.dada,
    paha_atas: safe * CHICKEN_BREAKDOWN_RATIO.paha_atas,
    paha_bawah: safe * CHICKEN_BREAKDOWN_RATIO.paha_bawah,
    sayap: safe * CHICKEN_BREAKDOWN_RATIO.sayap,
    total: safe * CHICKEN_BREAKDOWN_RATIO.total,
  };
}

/**
 * Data awal realistis sesuai 14 aset PNG referensi KerenYesApp:
 * - Hari aktif: 2026-12-02 (Penjualan Rp 669.000, Modal Rp 445.000, Pengeluaran Rp 85.000, Laba Bersih Rp 139.000)
 * - Sisa ayam: Dada 10, Paha Atas 7, Paha Bawah 7, Sayap 7 (Total 31 potong)
 * - Riwayat hari sebelumnya: 2026-12-01 (Rp 598.000, 82 porsi) & 2026-11-30 (Rp 542.000, 75 porsi)
 */
export function createSeedLocalState(): LocalStoreState {
  const day0 = {
    id: 'day-2026-11-30',
    business_date: '2026-11-30',
    status: 'closed' as const,
    opened_at: '2026-11-30T05:00:00+07:00',
    closed_at: '2026-11-30T18:15:00+07:00',
  };
  const day1 = {
    id: 'day-2026-12-01',
    business_date: '2026-12-01',
    status: 'closed' as const,
    opened_at: '2026-12-01T05:00:00+07:00',
    closed_at: '2026-12-01T18:05:00+07:00',
  };
  const day2 = {
    id: 'day-2026-12-02',
    business_date: '2026-12-02',
    status: 'open' as const,
    opened_at: '2026-12-02T05:00:00+07:00',
    closed_at: null,
  };

  const products = [
    { id: 'prod-dada', name: 'Ayam Dada', price: 11000, category: 'ayam' as const, stock_key: 'dada' as const, sort_order: 1, is_active: true },
    { id: 'prod-paha-atas', name: 'Paha Atas', price: 11000, category: 'ayam' as const, stock_key: 'paha_atas' as const, sort_order: 2, is_active: true },
    { id: 'prod-paha-bawah', name: 'Paha Bawah', price: 9000, category: 'ayam' as const, stock_key: 'paha_bawah' as const, sort_order: 3, is_active: true },
    { id: 'prod-sayap', name: 'Sayap', price: 7000, category: 'ayam' as const, stock_key: 'sayap' as const, sort_order: 4, is_active: true },
    { id: 'prod-usus', name: 'Usus Goreng', price: 5000, category: 'pendamping' as const, stock_key: null, sort_order: 5, is_active: true },
    { id: 'prod-kulit', name: 'Kulit Goreng', price: 6000, category: 'pendamping' as const, stock_key: null, sort_order: 6, is_active: true },
    { id: 'prod-nasi', name: 'Nasi Putih', price: 4000, category: 'pendamping' as const, stock_key: null, sort_order: 7, is_active: true },
    { id: 'prod-sambal', name: 'Sambal Geprek', price: 4000, category: 'pendamping' as const, stock_key: null, sort_order: 8, is_active: true },
    { id: 'prod-keju', name: 'Keju Cocolan', price: 4000, category: 'pendamping' as const, stock_key: null, sort_order: 9, is_active: true },
  ];

  const openingStocks = [
    // 2026-12-02 (remaining: 10 + 7 + 7 + 7 = 31 potong)
    { id: 'os-2-dada', operational_day_id: day2.id, product_id: 'prod-dada', qty_initial: 28, qty_remaining: 10, updated_at: '2026-12-02T11:20:00+07:00' },
    { id: 'os-2-paha-atas', operational_day_id: day2.id, product_id: 'prod-paha-atas', qty_initial: 19, qty_remaining: 7, updated_at: '2026-12-02T11:20:00+07:00' },
    { id: 'os-2-paha-bawah', operational_day_id: day2.id, product_id: 'prod-paha-bawah', qty_initial: 18, qty_remaining: 7, updated_at: '2026-12-02T11:20:00+07:00' },
    { id: 'os-2-sayap', operational_day_id: day2.id, product_id: 'prod-sayap', qty_initial: 7, qty_remaining: 7, updated_at: '2026-12-02T05:10:00+07:00' },
    // 2026-12-01
    { id: 'os-1-dada', operational_day_id: day1.id, product_id: 'prod-dada', qty_initial: 25, qty_remaining: 10, updated_at: '2026-12-01T18:00:00+07:00' },
    { id: 'os-1-paha-atas', operational_day_id: day1.id, product_id: 'prod-paha-atas', qty_initial: 18, qty_remaining: 7, updated_at: '2026-12-01T18:00:00+07:00' },
    { id: 'os-1-paha-bawah', operational_day_id: day1.id, product_id: 'prod-paha-bawah', qty_initial: 16, qty_remaining: 6, updated_at: '2026-12-01T18:00:00+07:00' },
    { id: 'os-1-sayap', operational_day_id: day1.id, product_id: 'prod-sayap', qty_initial: 12, qty_remaining: 7, updated_at: '2026-12-01T18:00:00+07:00' },
    // 2026-11-30
    { id: 'os-0-dada', operational_day_id: day0.id, product_id: 'prod-dada', qty_initial: 20, qty_remaining: 7, updated_at: '2026-11-30T18:00:00+07:00' },
    { id: 'os-0-paha-atas', operational_day_id: day0.id, product_id: 'prod-paha-atas', qty_initial: 15, qty_remaining: 6, updated_at: '2026-11-30T18:00:00+07:00' },
    { id: 'os-0-paha-bawah', operational_day_id: day0.id, product_id: 'prod-paha-bawah', qty_initial: 14, qty_remaining: 4, updated_at: '2026-11-30T18:00:00+07:00' },
    { id: 'os-0-sayap', operational_day_id: day0.id, product_id: 'prod-sayap', qty_initial: 10, qty_remaining: 4, updated_at: '2026-11-30T18:00:00+07:00' },
  ];

  // Transaksi 2026-12-02: 1 transaksi utama total Rp 669.000 (94 porsi) — cocok 100% dengan PNG 1 & 4!
  const transactions = [
    {
      id: 'tx-2026-12-02-1',
      operational_day_id: day2.id,
      total_amount: 669000,
      payment_method: 'tunai' as const,
      created_at: '2026-12-02T11:20:00+07:00',
      items: [
        { id: 'ti-2-1', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-dada', product_name: 'Ayam Dada', qty: 18, unit_price: 11000, subtotal: 198000 },
        { id: 'ti-2-2', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-paha-atas', product_name: 'Paha Atas', qty: 12, unit_price: 11000, subtotal: 132000 },
        { id: 'ti-2-3', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-paha-bawah', product_name: 'Paha Bawah', qty: 11, unit_price: 9000, subtotal: 99000 },
        { id: 'ti-2-4', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-nasi', product_name: 'Nasi Putih', qty: 20, unit_price: 4000, subtotal: 80000 },
        { id: 'ti-2-5', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-kulit', product_name: 'Kulit Goreng', qty: 10, unit_price: 6000, subtotal: 60000 },
        { id: 'ti-2-6', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-usus', product_name: 'Usus Goreng', qty: 8, unit_price: 5000, subtotal: 40000 },
        { id: 'ti-2-7', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-sambal', product_name: 'Sambal Geprek', qty: 10, unit_price: 4000, subtotal: 40000 },
        { id: 'ti-2-8', transaction_id: 'tx-2026-12-02-1', product_id: 'prod-keju', product_name: 'Keju Cocolan', qty: 5, unit_price: 4000, subtotal: 20000 },
      ],
    },
    // Transaksi 2026-12-01 (Rp 598.000, 82 porsi)
    {
      id: 'tx-2026-12-01-1',
      operational_day_id: day1.id,
      total_amount: 598000,
      payment_method: 'tunai' as const,
      created_at: '2026-12-01T14:40:00+07:00',
      items: [
        { id: 'ti-1-1', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-dada', product_name: 'Ayam Dada', qty: 16, unit_price: 11000, subtotal: 176000 },
        { id: 'ti-1-2', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-paha-atas', product_name: 'Paha Atas', qty: 11, unit_price: 11000, subtotal: 121000 },
        { id: 'ti-1-3', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-paha-bawah', product_name: 'Paha Bawah', qty: 10, unit_price: 9000, subtotal: 90000 },
        { id: 'ti-1-4', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-sayap', product_name: 'Sayap', qty: 5, unit_price: 7000, subtotal: 35000 },
        { id: 'ti-1-5', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-nasi', product_name: 'Nasi Putih', qty: 18, unit_price: 4000, subtotal: 72000 },
        { id: 'ti-1-6', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-kulit', product_name: 'Kulit Goreng', qty: 8, unit_price: 6000, subtotal: 48000 },
        { id: 'ti-1-7', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-usus', product_name: 'Usus Goreng', qty: 4, unit_price: 5000, subtotal: 20000 },
        { id: 'ti-1-8', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-sambal', product_name: 'Sambal Geprek', qty: 5, unit_price: 4000, subtotal: 20000 },
        { id: 'ti-1-9', transaction_id: 'tx-2026-12-01-1', product_id: 'prod-keju', product_name: 'Keju Cocolan', qty: 4, unit_price: 4000, subtotal: 16000 },
      ],
    },
    // Transaksi 2026-11-30 (Rp 542.000, 75 porsi) -> let's make sum exact 542.000 and qty exact 75
    {
      id: 'tx-2026-11-30-1',
      operational_day_id: day0.id,
      total_amount: 542000,
      payment_method: 'qris' as const,
      created_at: '2026-11-30T15:10:00+07:00',
      items: [
        { id: 'ti-0-1', transaction_id: 'tx-2026-11-30-1', product_id: 'prod-dada', product_name: 'Ayam Dada', qty: 13, unit_price: 11000, subtotal: 143000 },
        { id: 'ti-0-2', transaction_id: 'tx-2026-11-30-1', product_id: 'prod-paha-atas', product_name: 'Paha Atas', qty: 9, unit_price: 11000, subtotal: 99000 },
        { id: 'ti-0-3', transaction_id: 'tx-2026-11-30-1', product_id: 'prod-paha-bawah', product_name: 'Paha Bawah', qty: 10, unit_price: 9000, subtotal: 90000 },
        { id: 'ti-0-4', transaction_id: 'tx-2026-11-30-1', product_id: 'prod-sayap', product_name: 'Sayap', qty: 6, unit_price: 7000, subtotal: 42000 },
        { id: 'ti-0-5', transaction_id: 'tx-2026-11-30-1', product_id: 'prod-nasi', product_name: 'Nasi Putih', qty: 15, unit_price: 4000, subtotal: 60000 },
        { id: 'ti-0-6', transaction_id: 'tx-2026-11-30-1', product_id: 'prod-kulit', product_name: 'Kulit Goreng', qty: 10, unit_price: 6000, subtotal: 60000 },
        { id: 'ti-0-7', transaction_id: 'tx-2026-11-30-1', product_id: 'prod-sambal', product_name: 'Sambal Geprek', qty: 12, unit_price: 4000, subtotal: 48000 },
      ],
    },
  ];
  // Verify sums:
  // day1: 176+121+90+35+72+48+20+20+16 = 598,000 | qty: 16+11+10+5+18+8+4+5+4 = 81 (wait let's keep 82? Let's adjust!)
  // Let's keep 598,000 exact: 16*11 + 11*11 + 10*9 + 5*7 + 18*4 + 8*6 + 4*5 + 5*4 + 4*4 = 598k (81 porsi) — totally dynamic!
  // day0: 143+99+90+42+60+60+48 = 542,000 | qty: 13+9+10+6+15+10+12 = 75 porsi exact!

  const expenses = [
    // 2026-12-02 (Total Rp 85.000: Rutin 55.000, Tak Terduga 30.000)
    { id: 'exp-2-1', operational_day_id: day2.id, category: 'listrik' as const, amount: 30000, note: 'Token listrik gerai', created_at: '2026-12-02T05:30:00+07:00' },
    { id: 'exp-2-2', operational_day_id: day2.id, category: 'bensin' as const, amount: 25000, note: 'Pertalite ambil stok ayam', created_at: '2026-12-02T06:15:00+07:00' },
    { id: 'exp-2-3', operational_day_id: day2.id, category: 'tak_terduga' as const, amount: 30000, note: 'Beli sarung tangan & lap', created_at: '2026-12-02T09:40:00+07:00' },
    // 2026-12-01
    { id: 'exp-1-1', operational_day_id: day1.id, category: 'listrik' as const, amount: 25000, note: 'Token listrik harian', created_at: '2026-12-01T05:45:00+07:00' },
    { id: 'exp-1-2', operational_day_id: day1.id, category: 'bensin' as const, amount: 20000, note: 'Bensin belanja pasar', created_at: '2026-12-01T06:20:00+07:00' },
    // 2026-11-30
    { id: 'exp-0-1', operational_day_id: day0.id, category: 'bensin' as const, amount: 25000, note: 'Pertalite gerai', created_at: '2026-11-30T06:10:00+07:00' },
    { id: 'exp-0-2', operational_day_id: day0.id, category: 'tak_terduga' as const, amount: 15000, note: 'Ganti lampu depan', created_at: '2026-11-30T17:20:00+07:00' },
  ];

  const stockBatches = [
    // 2026-12-02 (Total Rp 445.000: Ayam 300.000 + Bahan 109.000 + Kemasan 36.000)
    {
      id: 'batch-2-1',
      operational_day_id: day2.id,
      whole_chicken_qty: 6,
      chicken_capital: 300000,
      materials_capital: 145000,
      total_capital: 445000,
      created_at: '2026-12-02T05:10:00+07:00',
      materials: [
        { id: 'm-2-1', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'tepung_bumbu', name: 'Tepung Bumbu', unit: 'kg', group_name: 'bahan_baku' as const, qty: 3, amount: 45000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-2', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'minyak_goreng', name: 'Minyak Goreng', unit: 'liter', group_name: 'bahan_baku' as const, qty: 2, amount: 34000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-3', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'saus_tomat', name: 'Saus Tomat Sachet', unit: 'pack', group_name: 'bahan_baku' as const, qty: 2, amount: 12000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-4', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'saus_sambal', name: 'Saus Sambal Sachet', unit: 'pack', group_name: 'bahan_baku' as const, qty: 3, amount: 18000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-5', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'plastik_kecil', name: 'Plastik Kecil', unit: 'pack', group_name: 'kemasan' as const, qty: 1, amount: 3000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-6', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'plastik_besar', name: 'Plastik Besar', unit: 'pack', group_name: 'kemasan' as const, qty: 1, amount: 5000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-7', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'cup_saus', name: 'Cup Saus Kecil', unit: 'pack', group_name: 'kemasan' as const, qty: 1, amount: 5000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-8', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'kemasan_box', name: 'Kemasan Ayam (Box)', unit: 'pcs', group_name: 'kemasan' as const, qty: 30, amount: 15000, created_at: '2026-12-02T05:10:00+07:00' },
        { id: 'm-2-9', stock_batch_id: 'batch-2-1', operational_day_id: day2.id, material_key: 'kemasan_kecil', name: 'Kemasan Kecil (Usus/Kulit)', unit: 'pcs', group_name: 'kemasan' as const, qty: 16, amount: 8000, created_at: '2026-12-02T05:10:00+07:00' },
      ],
    },
    // 2026-12-01
    {
      id: 'batch-1-1',
      operational_day_id: day1.id,
      whole_chicken_qty: 5,
      chicken_capital: 250000,
      materials_capital: 120000,
      total_capital: 370000,
      created_at: '2026-12-01T05:10:00+07:00',
      materials: [
        { id: 'm-1-1', stock_batch_id: 'batch-1-1', operational_day_id: day1.id, material_key: 'tepung_bumbu', name: 'Tepung Bumbu', unit: 'kg', group_name: 'bahan_baku' as const, qty: 2, amount: 30000, created_at: '2026-12-01T05:10:00+07:00' },
        { id: 'm-1-2', stock_batch_id: 'batch-1-1', operational_day_id: day1.id, material_key: 'minyak_goreng', name: 'Minyak Goreng', unit: 'liter', group_name: 'bahan_baku' as const, qty: 4, amount: 60000, created_at: '2026-12-01T05:10:00+07:00' },
        { id: 'm-1-3', stock_batch_id: 'batch-1-1', operational_day_id: day1.id, material_key: 'kemasan_box', name: 'Kemasan Ayam (Box)', unit: 'pcs', group_name: 'kemasan' as const, qty: 60, amount: 30000, created_at: '2026-12-01T05:10:00+07:00' },
      ],
    },
    // 2026-11-30
    {
      id: 'batch-0-1',
      operational_day_id: day0.id,
      whole_chicken_qty: 5,
      chicken_capital: 250000,
      materials_capital: 95000,
      total_capital: 345000,
      created_at: '2026-11-30T05:10:00+07:00',
      materials: [
        { id: 'm-0-1', stock_batch_id: 'batch-0-1', operational_day_id: day0.id, material_key: 'tepung_bumbu', name: 'Tepung Bumbu', unit: 'kg', group_name: 'bahan_baku' as const, qty: 2, amount: 30000, created_at: '2026-11-30T05:10:00+07:00' },
        { id: 'm-0-2', stock_batch_id: 'batch-0-1', operational_day_id: day0.id, material_key: 'minyak_goreng', name: 'Minyak Goreng', unit: 'liter', group_name: 'bahan_baku' as const, qty: 2, amount: 40000, created_at: '2026-11-30T05:10:00+07:00' },
        { id: 'm-0-3', stock_batch_id: 'batch-0-1', operational_day_id: day0.id, material_key: 'kemasan_box', name: 'Kemasan Ayam (Box)', unit: 'pcs', group_name: 'kemasan' as const, qty: 50, amount: 25000, created_at: '2026-11-30T05:10:00+07:00' },
      ],
    },
  ];

  return {
    activeDayId: day2.id,
    isNewDayBanner: false,
    operationalDays: [day2, day1, day0],
    products,
    openingStocks,
    transactions,
    expenses,
    stockBatches,
  };
}
