import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Expense,
  ExpenseCategory,
  OpeningStock,
  OperationalDay,
  PaymentMethod,
  Product,
  StockBatch,
  StockMaterialEntry,
  Transaction,
} from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-ref');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

function requireClient(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi. Periksa VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export async function fetchAllDataFromSupabase(): Promise<{
  operationalDays: OperationalDay[];
  products: Product[];
  openingStocks: OpeningStock[];
  transactions: Transaction[];
  expenses: Expense[];
  stockBatches: StockBatch[];
}> {
  const client = requireClient();

  const [daysRes, prodRes, stockRes, txRes, expRes, batchRes] = await Promise.all([
    client.from('operational_days').select('*').order('business_date', { ascending: false }),
    client.from('products').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    client.from('opening_stocks').select('*'),
    client
      .from('transactions')
      .select('*, transaction_items(*, products(name))')
      .order('created_at', { ascending: false }),
    client.from('expenses').select('*').order('created_at', { ascending: false }),
    client
      .from('stock_batches')
      .select('*, stock_material_entries(*)')
      .order('created_at', { ascending: false }),
  ]);

  if (daysRes.error) throw daysRes.error;
  if (prodRes.error) throw prodRes.error;
  if (stockRes.error) throw stockRes.error;
  if (txRes.error) throw txRes.error;
  if (expRes.error) throw expRes.error;
  if (batchRes.error) throw batchRes.error;

  const products: Product[] = (prodRes.data ?? []).map((p) => ({
    ...p,
    price: Number(p.price),
  }));

  const transactions: Transaction[] = (txRes.data ?? []).map((tx) => ({
    id: tx.id,
    operational_day_id: tx.operational_day_id,
    total_amount: Number(tx.total_amount),
    payment_method: tx.payment_method as PaymentMethod,
    created_at: tx.created_at,
    items: (tx.transaction_items ?? []).map((item: {
      id: string;
      transaction_id: string;
      product_id: string;
      qty: number;
      unit_price: number | string;
      subtotal: number | string;
      products?: { name?: string } | null;
    }) => ({
      id: item.id,
      transaction_id: item.transaction_id,
      product_id: item.product_id,
      qty: Number(item.qty),
      unit_price: Number(item.unit_price),
      subtotal: Number(item.subtotal),
      product_name: item.products?.name,
    })),
  }));

  const expenses: Expense[] = (expRes.data ?? []).map((e) => ({
    ...e,
    category: e.category as ExpenseCategory,
    amount: Number(e.amount),
  }));

  const stockBatches: StockBatch[] = (batchRes.data ?? []).map((b) => ({
    id: b.id,
    operational_day_id: b.operational_day_id,
    whole_chicken_qty: Number(b.whole_chicken_qty),
    chicken_capital: Number(b.chicken_capital),
    materials_capital: Number(b.materials_capital),
    total_capital: Number(b.total_capital),
    created_at: b.created_at,
    materials: (b.stock_material_entries ?? []).map((m: StockMaterialEntry) => ({
      ...m,
      qty: Number(m.qty),
      amount: Number(m.amount),
    })),
  }));

  return {
    operationalDays: (daysRes.data ?? []) as OperationalDay[],
    products,
    openingStocks: (stockRes.data ?? []) as OpeningStock[],
    transactions,
    expenses,
    stockBatches,
  };
}

export async function rpcCreatePosTransaction(
  operationalDayId: string,
  paymentMethod: PaymentMethod,
  items: Array<{ product_id: string; qty: number }>
) {
  const client = requireClient();
  const { data, error } = await client.rpc('create_pos_transaction', {
    p_operational_day_id: operationalDayId,
    p_payment_method: paymentMethod,
    p_items: items,
  });
  if (error) throw error;
  return data;
}

export async function rpcUpdatePosTransaction(
  transactionId: string,
  paymentMethod: PaymentMethod,
  items: Array<{ product_id: string; qty: number }>
) {
  const client = requireClient();
  const { data, error } = await client.rpc('update_pos_transaction', {
    p_transaction_id: transactionId,
    p_payment_method: paymentMethod,
    p_items: items,
  });
  if (error) throw error;
  return data;
}

export async function rpcRecordOpeningStock(
  operationalDayId: string,
  wholeChickenQty: number,
  chickenCapital: number,
  materials: Array<{
    material_key: string;
    name: string;
    unit: string;
    group_name: 'bahan_baku' | 'kemasan';
    qty: number;
    amount: number;
  }>
) {
  const client = requireClient();
  const { data, error } = await client.rpc('record_opening_stock', {
    p_operational_day_id: operationalDayId,
    p_whole_chicken_qty: wholeChickenQty,
    p_chicken_capital: chickenCapital,
    p_materials: materials,
  });
  if (error) throw error;
  return data;
}

export async function rpcStartNewOperationalDay(currentDayId: string, newDate: string) {
  const client = requireClient();
  const { data, error } = await client.rpc('start_new_operational_day', {
    p_current_day_id: currentDayId,
    p_new_date: newDate,
  });
  if (error) throw error;
  return data as string;
}

export async function insertExpenseSupabase(payload: {
  operational_day_id: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
}) {
  const client = requireClient();
  const { data, error } = await client.from('expenses').insert(payload).select('*').single();
  if (error) throw error;
  return { ...data, amount: Number(data.amount) } as Expense;
}

export async function deleteExpenseSupabase(expenseId: string) {
  const client = requireClient();
  const { error } = await client.from('expenses').delete().eq('id', expenseId);
  if (error) throw error;
}
