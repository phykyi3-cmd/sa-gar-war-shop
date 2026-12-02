-- Run this SQL in your Supabase SQL Editor to enable live multi-device sync

-- 1. Shop Settings table
create table if not exists shop_settings (
  id int primary key default 1,
  shop_name text not null default 'စကားဝါ (Sa Gar War)',
  tagline text not null default 'ကျောင်းတွင်း လတ်ဆတ်တဲ့ မုန့်မျိုးစုံ 🌼',
  kpay_number text default '09-XXXXXXXXX',
  kpay_name text default 'Sa Gar War Shop',
  telegram_bot_token text default '',
  telegram_chat_id text default '',
  is_open boolean default true,
  updated_at timestamptz default now()
);

insert into shop_settings (id) values (1) on conflict (id) do nothing;

-- 2. Products table
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'အကြော်/အသုပ်',
  price int not null,
  description text default '',
  image_url text default '',
  in_stock boolean default true,
  created_at timestamptz default now()
);

-- 3. Orders table
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  location text not null,
  payment_method text not null default 'COD',
  note text default '',
  items jsonb not null default '[]'::jsonb,
  total_price int not null,
  status text not null default 'pending',
  created_at timestamptz default now()
);

-- 4. Enable Realtime
alter publication supabase_realtime add table products;
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table shop_settings;

-- 5. Open RLS Policies (Simple Campus Single-Vendor Setup)
alter table shop_settings enable row level security;
alter table products enable row level security;
alter table orders enable row level security;

create policy "Public read settings" on shop_settings for select using (true);
create policy "Public update settings" on shop_settings for update using (true);

create policy "Public read products" on products for select using (true);
create policy "Public write products" on products for all using (true);

create policy "Public read orders" on orders for select using (true);
create policy "Public insert orders" on orders for insert with check (true);
create policy "Public update orders" on orders for update using (true);
