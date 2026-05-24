create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric not null,
  category text,
  image_url text,
  description text,
  sizes text[] default '{}',
  is_available boolean default true,
  created_at timestamp with time zone default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text,
  phone text,
  address text,
  products jsonb,
  total numeric,
  status text default 'new',
  created_at timestamp with time zone default now()
);

alter table products enable row level security;
alter table orders enable row level security;

create policy "Allow public read products" on products for select using (true);
create policy "Allow public insert products" on products for insert with check (true);
create policy "Allow public update products" on products for update using (true) with check (true);
create policy "Allow public delete products" on products for delete using (true);

create policy "Allow public read orders" on orders for select using (true);
create policy "Allow public insert orders" on orders for insert with check (true);
create policy "Allow public update orders" on orders for update using (true) with check (true);
create policy "Allow public delete orders" on orders for delete using (true);
