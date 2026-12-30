export type StockKey = 'dada' | 'paha_atas' | 'paha_bawah' | 'sayap';

export type PaymentMethod = 'tunai' | 'qris' | 'transfer';

export type ExpenseCategory = 'listrik' | 'bensin' | 'tak_terduga';

export type RecapPeriod = 'harian' | 'mingguan' | 'bulanan';

export type MaterialGroup = 'bahan_baku' | 'kemasan';

export interface OperationalDay {
  id: string;
  business_date: string; // YYYY-MM-DD
  status: 'open' | 'closed';
  opened_at: string;
  closed_at: string | null;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'ayam' | 'pendamping';
  stock_key: StockKey | null;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface OpeningStock {
  id: string;
  operational_day_id: string;
  product_id: string;
  qty_initial: number;
  qty_remaining: number;
  updated_at: string;
}

export interface TransactionItem {
  id: string;
  transaction_id: string;
  product_id: string;
  qty: number;
  unit_price: number;
  subtotal: number;
  product_name?: string;
}

export interface Transaction {
  id: string;
  operational_day_id: string;
  total_amount: number;
  payment_method: PaymentMethod;
  created_at: string;
  items: TransactionItem[];
}

export interface Expense {
  id: string;
  operational_day_id: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
  created_at: string;
}

export interface StockMaterialDefinition {
  material_key: string;
  name: string;
  unit: string;
  group_name: MaterialGroup;
  default_qty: number;
  default_amount: number;
}

export interface StockMaterialEntry {
  id: string;
  stock_batch_id: string;
  operational_day_id: string;
  material_key: string;
  name: string;
  unit: string;
  group_name: MaterialGroup;
  qty: number;
  amount: number;
  created_at: string;
}

export interface StockBatch {
  id: string;
  operational_day_id: string;
  whole_chicken_qty: number;
  chicken_capital: number;
  materials_capital: number;
  total_capital: number;
  created_at: string;
  materials: StockMaterialEntry[];
}

export interface ChickenStockSummary {
  dada: number;
  paha_atas: number;
  paha_bawah: number;
  sayap: number;
  total: number;
}

export interface FinancialRecap {
  label: string;
  dateKey: string;
  totalSales: number;
  transactionCount: number;
  totalPortions: number;
  chickenCapital: number;
  wholeChickenQty: number;
  ingredientsCapital: number;
  packagingCapital: number;
  totalCapital: number;
  grossProfit: number;
  routineExpenses: number;
  unexpectedExpenses: number;
  totalExpenses: number;
  netProfit: number;
  soldItems: Array<{
    product_id: string;
    name: string;
    qty: number;
    subtotal: number;
  }>;
}

export interface SavedStockConfirmation {
  totalCapital: number;
  wholeChickenQty: number;
  breakdown: ChickenStockSummary;
  materialsCapital: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface LocalStoreState {
  activeDayId: string;
  isNewDayBanner: boolean;
  operationalDays: OperationalDay[];
  products: Product[];
  openingStocks: OpeningStock[];
  transactions: Transaction[];
  expenses: Expense[];
  stockBatches: StockBatch[];
}
