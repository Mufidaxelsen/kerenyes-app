-- =============================================================================
-- KerenYesApp (Kerenyes) — Skema Database PostgreSQL (Supabase)
-- Jalankan file ini di Supabase SQL Editor untuk membuat tabel, RLS, RPC atomik,
-- dan data awal (seed) sesuai referensi 14 layar Figma Kerenyes.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. TABEL UTAMA
-- -----------------------------------------------------------------------------

create table if not exists public.operational_days (
  id uuid primary key default gen_random_uuid(),
  business_date date not null unique,
  status text not null default 'open' check (status in ('open', 'closed')),
  opened_at timestamptz not null default now(),
  closed_at timestamptz
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  price numeric(12, 0) not null check (price >= 0),
  category text not null default 'pendamping' check (category in ('ayam', 'pendamping')),
  stock_key text unique check (stock_key in ('dada', 'paha_atas', 'paha_bawah', 'sayap') or stock_key is null),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.opening_stocks (
  id uuid primary key default gen_random_uuid(),
  operational_day_id uuid not null references public.operational_days(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  qty_initial integer not null default 0 check (qty_initial >= 0),
  qty_remaining integer not null default 0 check (qty_remaining >= 0),
  updated_at timestamptz not null default now(),
  unique (operational_day_id, product_id)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  operational_day_id uuid not null references public.operational_days(id) on delete cascade,
  total_amount numeric(12, 0) not null default 0 check (total_amount >= 0),
  payment_method text not null default 'tunai' check (payment_method in ('tunai', 'qris', 'transfer')),
  created_at timestamptz not null default now()
);

create table if not exists public.transaction_items (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  qty integer not null check (qty > 0),
  unit_price numeric(12, 0) not null check (unit_price >= 0),
  subtotal numeric(12, 0) not null check (subtotal >= 0)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  operational_day_id uuid not null references public.operational_days(id) on delete cascade,
  category text not null check (category in ('listrik', 'bensin', 'tak_terduga')),
  amount numeric(12, 0) not null check (amount > 0),
  note text not null default '',
  created_at timestamptz not null default now()
);

-- Tabel pendukung rincian modal Stok Awal (pembelian ayam utuh & bahan baku/kemasan)
create table if not exists public.stock_batches (
  id uuid primary key default gen_random_uuid(),
  operational_day_id uuid not null references public.operational_days(id) on delete cascade,
  whole_chicken_qty integer not null default 0 check (whole_chicken_qty >= 0),
  chicken_capital numeric(12, 0) not null default 0 check (chicken_capital >= 0),
  materials_capital numeric(12, 0) not null default 0 check (materials_capital >= 0),
  total_capital numeric(12, 0) not null default 0 check (total_capital >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.stock_material_entries (
  id uuid primary key default gen_random_uuid(),
  stock_batch_id uuid not null references public.stock_batches(id) on delete cascade,
  operational_day_id uuid not null references public.operational_days(id) on delete cascade,
  material_key text not null,
  name text not null,
  unit text not null,
  group_name text not null check (group_name in ('bahan_baku', 'kemasan')),
  qty integer not null default 0 check (qty >= 0),
  amount numeric(12, 0) not null default 0 check (amount >= 0),
  created_at timestamptz not null default now()
);

-- Index untuk performa query harian & rekap
create index if not exists idx_opening_stocks_day on public.opening_stocks(operational_day_id);
create index if not exists idx_transactions_day on public.transactions(operational_day_id, created_at desc);
create index if not exists idx_transaction_items_tx on public.transaction_items(transaction_id);
create index if not exists idx_expenses_day on public.expenses(operational_day_id, created_at desc);
create index if not exists idx_stock_batches_day on public.stock_batches(operational_day_id);
create index if not exists idx_stock_material_entries_day on public.stock_material_entries(operational_day_id);

-- -----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
alter table public.operational_days enable row level security;
alter table public.products enable row level security;
alter table public.opening_stocks enable row level security;
alter table public.transactions enable row level security;
alter table public.transaction_items enable row level security;
alter table public.expenses enable row level security;
alter table public.stock_batches enable row level security;
alter table public.stock_material_entries enable row level security;

-- Catatan: Policy di bawah memudahkan mode single-gerai (anon + authenticated).
-- Untuk deployment multi-user produksi, ganti `using (true)` dengan pengecekan
-- `auth.role() = 'authenticated'` dan kolom `owner_id = auth.uid()`.
drop policy if exists "allow_all_operational_days" on public.operational_days;
create policy "allow_all_operational_days" on public.operational_days for all using (true) with check (true);

drop policy if exists "allow_all_products" on public.products;
create policy "allow_all_products" on public.products for all using (true) with check (true);

drop policy if exists "allow_all_opening_stocks" on public.opening_stocks;
create policy "allow_all_opening_stocks" on public.opening_stocks for all using (true) with check (true);

drop policy if exists "allow_all_transactions" on public.transactions;
create policy "allow_all_transactions" on public.transactions for all using (true) with check (true);

drop policy if exists "allow_all_transaction_items" on public.transaction_items;
create policy "allow_all_transaction_items" on public.transaction_items for all using (true) with check (true);

drop policy if exists "allow_all_expenses" on public.expenses;
create policy "allow_all_expenses" on public.expenses for all using (true) with check (true);

drop policy if exists "allow_all_stock_batches" on public.stock_batches;
create policy "allow_all_stock_batches" on public.stock_batches for all using (true) with check (true);

drop policy if exists "allow_all_stock_material_entries" on public.stock_material_entries;
create policy "allow_all_stock_material_entries" on public.stock_material_entries for all using (true) with check (true);

-- -----------------------------------------------------------------------------
-- 3. FUNGSI RPC ATOMIK (TRANSACTIONAL)
-- -----------------------------------------------------------------------------

-- 3a. Simpan transaksi kasir & kurangi stok secara atomik
create or replace function public.create_pos_transaction(
  p_operational_day_id uuid,
  p_payment_method text default 'tunai',
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_tx_id uuid;
  v_total numeric(12, 0) := 0;
  v_item jsonb;
  v_product record;
  v_stock record;
  v_qty integer;
  v_subtotal numeric(12, 0);
  v_created_at timestamptz;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Minimal 1 menu harus dipilih';
  end if;

  if p_payment_method not in ('tunai', 'qris', 'transfer') then
    raise exception 'Metode pembayaran tidak valid';
  end if;

  insert into public.transactions (operational_day_id, total_amount, payment_method)
  values (p_operational_day_id, 0, p_payment_method)
  returning id, created_at into v_tx_id, v_created_at;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'qty')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Jumlah item harus lebih dari 0';
    end if;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid and is_active = true;

    if not found then
      raise exception 'Produk tidak ditemukan atau nonaktif';
    end if;

    -- Validasi & kurangi stok hanya untuk menu potongan ayam yang dilacak
    if v_product.stock_key is not null then
      select * into v_stock
      from public.opening_stocks
      where operational_day_id = p_operational_day_id
        and product_id = v_product.id
      for update;

      if not found then
        raise exception 'Stok untuk % belum diatur hari ini', v_product.name;
      end if;

      if v_stock.qty_remaining < v_qty then
        raise exception 'Stok % tidak mencukupi (sisa: % ptg)', v_product.name, v_stock.qty_remaining;
      end if;

      update public.opening_stocks
      set qty_remaining = qty_remaining - v_qty,
          updated_at = now()
      where id = v_stock.id;
    end if;

    v_subtotal := v_product.price * v_qty;
    v_total := v_total + v_subtotal;

    insert into public.transaction_items (transaction_id, product_id, qty, unit_price, subtotal)
    values (v_tx_id, v_product.id, v_qty, v_product.price, v_subtotal);
  end loop;

  update public.transactions
  set total_amount = v_total
  where id = v_tx_id;

  return jsonb_build_object(
    'id', v_tx_id,
    'operational_day_id', p_operational_day_id,
    'total_amount', v_total,
    'payment_method', p_payment_method,
    'created_at', v_created_at
  );
end;
$$;

-- 3b. Edit transaksi kasir tersimpan & sesuaikan stok secara atomik
create or replace function public.update_pos_transaction(
  p_transaction_id uuid,
  p_payment_method text default 'tunai',
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_tx record;
  v_old_item record;
  v_item jsonb;
  v_product record;
  v_stock record;
  v_qty integer;
  v_subtotal numeric(12, 0);
  v_total numeric(12, 0) := 0;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Minimal 1 menu harus dipilih';
  end if;

  select * into v_tx
  from public.transactions
  where id = p_transaction_id
  for update;

  if not found then
    raise exception 'Transaksi tidak ditemukan';
  end if;

  -- Kembalikan stok dari item lama
  for v_old_item in
    select ti.product_id, ti.qty, p.stock_key
    from public.transaction_items ti
    join public.products p on p.id = ti.product_id
    where ti.transaction_id = p_transaction_id
  loop
    if v_old_item.stock_key is not null then
      update public.opening_stocks
      set qty_remaining = qty_remaining + v_old_item.qty,
          updated_at = now()
      where operational_day_id = v_tx.operational_day_id
        and product_id = v_old_item.product_id;
    end if;
  end loop;

  delete from public.transaction_items where transaction_id = p_transaction_id;

  -- Masukkan item baru & potong stok ulang
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'qty')::integer;
    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid and is_active = true;

    if not found then
      raise exception 'Produk tidak ditemukan';
    end if;

    if v_product.stock_key is not null then
      select * into v_stock
      from public.opening_stocks
      where operational_day_id = v_tx.operational_day_id
        and product_id = v_product.id
      for update;

      if not found or v_stock.qty_remaining < v_qty then
        raise exception 'Stok % tidak mencukupi', v_product.name;
      end if;

      update public.opening_stocks
      set qty_remaining = qty_remaining - v_qty,
          updated_at = now()
      where id = v_stock.id;
    end if;

    v_subtotal := v_product.price * v_qty;
    v_total := v_total + v_subtotal;

    insert into public.transaction_items (transaction_id, product_id, qty, unit_price, subtotal)
    values (p_transaction_id, v_product.id, v_qty, v_product.price, v_subtotal);
  end loop;

  update public.transactions
  set total_amount = v_total,
      payment_method = p_payment_method
  where id = p_transaction_id;

  return jsonb_build_object(
    'id', p_transaction_id,
    'operational_day_id', v_tx.operational_day_id,
    'total_amount', v_total,
    'payment_method', p_payment_method
  );
end;
$$;

-- 3c. Simpan pembelian stok awal (1 ekor = 9 potong: Dada x3, P.Atas x2, P.Bawah x2, Sayap x2)
create or replace function public.record_opening_stock(
  p_operational_day_id uuid,
  p_whole_chicken_qty integer,
  p_chicken_capital numeric(12, 0),
  p_materials jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_batch_id uuid;
  v_materials_capital numeric(12, 0) := 0;
  v_mat jsonb;
  v_dada_id uuid;
  v_paha_atas_id uuid;
  v_paha_bawah_id uuid;
  v_sayap_id uuid;
begin
  select coalesce(sum((m->>'amount')::numeric), 0)
  into v_materials_capital
  from jsonb_array_elements(p_materials) m;

  insert into public.stock_batches (
    operational_day_id, whole_chicken_qty, chicken_capital, materials_capital, total_capital
  ) values (
    p_operational_day_id, p_whole_chicken_qty, p_chicken_capital, v_materials_capital,
    p_chicken_capital + v_materials_capital
  )
  returning id into v_batch_id;

  for v_mat in select * from jsonb_array_elements(p_materials)
  loop
    if coalesce((v_mat->>'qty')::integer, 0) > 0 or coalesce((v_mat->>'amount')::numeric, 0) > 0 then
      insert into public.stock_material_entries (
        stock_batch_id, operational_day_id, material_key, name, unit, group_name, qty, amount
      ) values (
        v_batch_id,
        p_operational_day_id,
        v_mat->>'material_key',
        v_mat->>'name',
        v_mat->>'unit',
        v_mat->>'group_name',
        coalesce((v_mat->>'qty')::integer, 0),
        coalesce((v_mat->>'amount')::numeric, 0)
      );
    end if;
  end loop;

  if p_whole_chicken_qty > 0 then
    select id into v_dada_id from public.products where stock_key = 'dada';
    select id into v_paha_atas_id from public.products where stock_key = 'paha_atas';
    select id into v_paha_bawah_id from public.products where stock_key = 'paha_bawah';
    select id into v_sayap_id from public.products where stock_key = 'sayap';

    insert into public.opening_stocks (operational_day_id, product_id, qty_initial, qty_remaining, updated_at)
    values
      (p_operational_day_id, v_dada_id, p_whole_chicken_qty * 3, p_whole_chicken_qty * 3, now()),
      (p_operational_day_id, v_paha_atas_id, p_whole_chicken_qty * 2, p_whole_chicken_qty * 2, now()),
      (p_operational_day_id, v_paha_bawah_id, p_whole_chicken_qty * 2, p_whole_chicken_qty * 2, now()),
      (p_operational_day_id, v_sayap_id, p_whole_chicken_qty * 2, p_whole_chicken_qty * 2, now())
    on conflict (operational_day_id, product_id) do update
    set qty_initial = public.opening_stocks.qty_initial + excluded.qty_initial,
        qty_remaining = public.opening_stocks.qty_remaining + excluded.qty_remaining,
        updated_at = now();
  end if;

  return v_batch_id;
end;
$$;

-- 3d. Ganti hari operasional tanpa menghapus riwayat transaksi hari sebelumnya
create or replace function public.start_new_operational_day(
  p_current_day_id uuid,
  p_new_date date
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_new_day_id uuid;
begin
  update public.operational_days
  set status = 'closed',
      closed_at = coalesce(closed_at, now())
  where id = p_current_day_id;

  insert into public.operational_days (business_date, status, opened_at)
  values (p_new_date, 'open', now())
  on conflict (business_date) do update
  set status = 'open',
      closed_at = null
  returning id into v_new_day_id;

  -- Bawa sisa stok potongan ayam dari hari sebelumnya jika belum ada di hari baru
  insert into public.opening_stocks (operational_day_id, product_id, qty_initial, qty_remaining, updated_at)
  select v_new_day_id, os.product_id, os.qty_remaining, os.qty_remaining, now()
  from public.opening_stocks os
  where os.operational_day_id = p_current_day_id
  on conflict (operational_day_id, product_id) do nothing;

  return v_new_day_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. SEED DATA AWAL (9 Produk Menu KerenYesApp)
-- -----------------------------------------------------------------------------
insert into public.products (name, price, category, stock_key, sort_order, is_active) values
  ('Ayam Dada', 11000, 'ayam', 'dada', 1, true),
  ('Paha Atas', 11000, 'ayam', 'paha_atas', 2, true),
  ('Paha Bawah', 9000, 'ayam', 'paha_bawah', 3, true),
  ('Sayap', 7000, 'ayam', 'sayap', 4, true),
  ('Usus Goreng', 5000, 'pendamping', null, 5, true),
  ('Kulit Goreng', 6000, 'pendamping', null, 6, true),
  ('Nasi Putih', 4000, 'pendamping', null, 7, true),
  ('Sambal Geprek', 4000, 'pendamping', null, 8, true),
  ('Keju Cocolan', 4000, 'pendamping', null, 9, true)
on conflict (name) do update
set price = excluded.price,
    category = excluded.category,
    stock_key = excluded.stock_key,
    sort_order = excluded.sort_order,
    is_active = excluded.is_active;

-- Seed hari operasional contoh (2026-12-02)
do $$
declare
  v_day_id uuid;
  v_tx1 uuid;
  v_batch_id uuid;
begin
  insert into public.operational_days (business_date, status, opened_at)
  values ('2026-12-02', 'open', '2026-12-02T05:00:00+07:00')
  on conflict (business_date) do nothing;

  select id into v_day_id from public.operational_days where business_date = '2026-12-02';

  -- Hanya isi seed jika belum ada stok pada hari tersebut
  if not exists (select 1 from public.opening_stocks where operational_day_id = v_day_id) then
    insert into public.opening_stocks (operational_day_id, product_id, qty_initial, qty_remaining)
    select v_day_id, id,
      case stock_key
        when 'dada' then 28
        when 'paha_atas' then 19
        when 'paha_bawah' then 18
        when 'sayap' then 7
      end,
      case stock_key
        when 'dada' then 10
        when 'paha_atas' then 7
        when 'paha_bawah' then 7
        when 'sayap' then 7
      end
    from public.products
    where stock_key is not null;

    insert into public.stock_batches (operational_day_id, whole_chicken_qty, chicken_capital, materials_capital, total_capital, created_at)
    values (v_day_id, 6, 300000, 145000, 445000, '2026-12-02T05:10:00+07:00')
    returning id into v_batch_id;

    insert into public.stock_material_entries (stock_batch_id, operational_day_id, material_key, name, unit, group_name, qty, amount) values
      (v_batch_id, v_day_id, 'tepung_bumbu', 'Tepung Bumbu', 'kg', 'bahan_baku', 3, 45000),
      (v_batch_id, v_day_id, 'minyak_goreng', 'Minyak Goreng', 'liter', 'bahan_baku', 2, 34000),
      (v_batch_id, v_day_id, 'saus_tomat', 'Saus Tomat Sachet', 'pack', 'bahan_baku', 2, 12000),
      (v_batch_id, v_day_id, 'saus_sambal', 'Saus Sambal Sachet', 'pack', 'bahan_baku', 3, 18000),
      (v_batch_id, v_day_id, 'plastik_kecil', 'Plastik Kecil', 'pack', 'kemasan', 1, 3000),
      (v_batch_id, v_day_id, 'plastik_besar', 'Plastik Besar', 'pack', 'kemasan', 1, 5000),
      (v_batch_id, v_day_id, 'cup_saus', 'Cup Saus Kecil', 'pack', 'kemasan', 1, 5000),
      (v_batch_id, v_day_id, 'kemasan_box', 'Kemasan Ayam (Box)', 'pcs', 'kemasan', 30, 15000),
      (v_batch_id, v_day_id, 'kemasan_kecil', 'Kemasan Kecil (Usus/Kulit)', 'pcs', 'kemasan', 16, 8000);

    insert into public.expenses (operational_day_id, category, amount, note, created_at) values
      (v_day_id, 'listrik', 30000, 'Token listrik gerai', '2026-12-02T05:30:00+07:00'),
      (v_day_id, 'bensin', 25000, 'Pertalite ambil stok ayam', '2026-12-02T06:15:00+07:00'),
      (v_day_id, 'tak_terduga', 30000, 'Beli sarung tangan & lap', '2026-12-02T09:40:00+07:00');

    -- Contoh transaksi rekap harian (total Rp 669.000, 94 porsi)
    insert into public.transactions (operational_day_id, total_amount, payment_method, created_at)
    values (v_day_id, 669000, 'tunai', '2026-12-02T11:20:00+07:00')
    returning id into v_tx1;

    insert into public.transaction_items (transaction_id, product_id, qty, unit_price, subtotal)
    select v_tx1, p.id, s.qty, p.price, p.price * s.qty
    from (values
      ('Ayam Dada', 18),
      ('Paha Atas', 12),
      ('Paha Bawah', 11),
      ('Nasi Putih', 20),
      ('Kulit Goreng', 10),
      ('Usus Goreng', 8),
      ('Sambal Geprek', 10),
      ('Keju Cocolan', 5)
    ) as s(name, qty)
    join public.products p on p.name = s.name;
  end if;
end $$;
