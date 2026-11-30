-- ============================================================================
-- Little Qalam Reading & Play Café — Supabase Schema, RLS & Seed Data
-- Salin dan jalankan skrip ini di SQL Editor Supabase.
-- ============================================================================

-- 1. Tabel Meja & Zona (zones_tables)
create table if not exists public.zones_tables (
  id text primary key,
  table_name text not null,
  zone_category text not null check (zone_category in ('Reading Nook', 'Play & Game Zone', 'Family Café Area')),
  capacity integer not null default 2,
  hourly_rate integer not null default 0,
  status text not null default 'Available' check (status in ('Available', 'Occupied', 'Reserved', 'Maintenance')),
  description text not null default '',
  amenities text[] not null default '{}',
  image_url text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Tabel Menu F&B (menu_items)
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category text not null check (category in ('Kids Meal', 'Parent''s Coffee & Tea', 'Healthy Snacks', 'Play & Dine Bundles')),
  price integer not null default 0,
  description text not null default '',
  is_available boolean not null default true,
  is_favorite boolean not null default false,
  allergens text,
  image_url text not null default '',
  created_at timestamptz not null default now()
);

-- 3. Tabel Koleksi Buku & Board Game (play_library)
create table if not exists public.play_library (
  id text primary key,
  title text not null,
  item_type text not null check (item_type in ('Book', 'Board Game')),
  age_range text not null default '',
  author_or_brand text not null default '',
  description text not null default '',
  status text not null default 'Available' check (status in ('Available', 'In Use', 'Maintenance')),
  location_shelf text not null default '',
  image_url text not null default '',
  created_at timestamptz not null default now()
);

-- 4. Tabel Reservasi & Pesanan (bookings_orders)
create table if not exists public.bookings_orders (
  id text primary key,
  booking_code text not null unique,
  parent_name text not null,
  child_name text not null,
  child_age text,
  whatsapp text not null,
  visit_date text not null,
  time_slot text not null,
  duration_hours integer not null default 1,
  guest_count integer not null default 1,
  table_id text not null,
  table_name text not null,
  zone_category text not null check (zone_category in ('Reading Nook', 'Play & Game Zone', 'Family Café Area')),
  table_fee integer not null default 0,
  ordered_items jsonb not null default '[]'::jsonb,
  fnb_total integer not null default 0,
  total_amount integer not null default 0,
  booking_status text not null default 'Pending' check (booking_status in ('Pending', 'Confirmed', 'Checked-In', 'Completed', 'Cancelled')),
  payment_status text not null default 'Unpaid' check (payment_status in ('Unpaid', 'Paid')),
  special_notes text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS) — Kebijakan Dasar
-- Catatan: Kebijakan di bawah mengizinkan akses penuh untuk anon/authenticated
-- agar aplikasi client & halaman /admin dapat langsung berjalan. Untuk produksi
-- skala penuh, batasi operasi write/delete hanya untuk role terautentikasi.
-- ============================================================================

grant usage on schema public to anon, authenticated;
grant all on table public.zones_tables to anon, authenticated;
grant all on table public.menu_items to anon, authenticated;
grant all on table public.play_library to anon, authenticated;
grant all on table public.bookings_orders to anon, authenticated;

alter table public.zones_tables enable row level security;
alter table public.menu_items enable row level security;
alter table public.play_library enable row level security;
alter table public.bookings_orders enable row level security;

drop policy if exists "Public access zones_tables" on public.zones_tables;
create policy "Public access zones_tables"
  on public.zones_tables
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Public access menu_items" on public.menu_items;
create policy "Public access menu_items"
  on public.menu_items
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Public access play_library" on public.play_library;
create policy "Public access play_library"
  on public.play_library
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Public access bookings_orders" on public.bookings_orders;
create policy "Public access bookings_orders"
  on public.bookings_orders
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- ============================================================================
-- Seed Data Awal
-- ============================================================================

-- Seed 6 Meja & Zona
insert into public.zones_tables (id, table_name, zone_category, capacity, hourly_rate, status, description, amenities, image_url)
values
  (
    'zt-1',
    'Sudut Baca Awan',
    'Reading Nook',
    3,
    15000,
    'Available',
    'Beanbag lembut dengan karpet bulu hangat dan rak buku cerita bergambar tepat di sebelahnya.',
    array['Beanbag Anak & Dewasa', 'Lampu Baca Hangat', 'Akses Rak Buku Anak'],
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'zt-2',
    'Sudut Baca Pohon',
    'Reading Nook',
    4,
    15000,
    'Available',
    'Area baca lesehan di bawah instalasi pohon kayu edukatif yang tenang dan nyaman untuk mendongeng.',
    array['Bantal Duduk Lantai', 'Kanopi Pohon Rindang', 'Stopkontak Aman Anak'],
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'zt-3',
    'Meja Board Game Kura-Kura',
    'Play & Game Zone',
    4,
    20000,
    'Available',
    'Meja kayu rendah bundar dengan permukaan luas untuk menggelar board game keluarga dan kartu edukasi.',
    array['Meja Luas Anti-Gores', 'Bebas Pinjam Board Game', 'Bantal Lesehan Empuk'],
    'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'zt-4',
    'Meja Sensory & Montessori',
    'Play & Game Zone',
    4,
    20000,
    'Available',
    'Dilengkapi baki kayu Montessori dan akses ke permainan balok kayu serta alat peraga motorik halus.',
    array['Tray Montessori', 'Akses Mainan Kayu', 'Kursi Anak Ergonomis'],
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'zt-5',
    'Meja Kafe Jendela 1',
    'Family Café Area',
    4,
    0,
    'Available',
    'Meja makan keluarga menghadap taman hijau dengan pencahayaan alami, cocok untuk bersantap dan ngopi santai.',
    array['Baby High Chair Tersedia', 'Wi-Fi Cepat', 'Pemandangan Taman'],
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'zt-6',
    'Meja Kafe Sofa Keluarga',
    'Family Café Area',
    6,
    0,
    'Available',
    'Sofa panjang empuk untuk keluarga besar dengan jarak pandang langsung ke area baca dan bermain anak.',
    array['Sofa Keluarga Luas', 'Pantau Anak dengan Mudah', 'Stopkontak di Tiap Sisi'],
    'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=800&q=80'
  )
on conflict (id) do nothing;

-- Seed 8 Menu F&B
insert into public.menu_items (id, name, category, price, description, is_available, is_favorite, allergens, image_url)
values
  (
    'mn-1',
    'Nasi Bento Kura-Kura Kecil',
    'Kids Meal',
    28000,
    'Nasi hangat bentuk kura-kura dengan chicken teriyaki homemade, tamagoyaki lembut, dan brokoli kukus.',
    true,
    true,
    'Telur, Kedelai',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'mn-2',
    'Mini Pancake Madu & Pisang',
    'Kids Meal',
    22000,
    'Pancake gandum mini yang fluffy disajikan dengan irisan pisang segar, buah beri, dan madu hutan murni.',
    true,
    true,
    'Gandum, Susu, Telur',
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'mn-3',
    'Makaroni Panggang Keju Lumer',
    'Kids Meal',
    25000,
    'Makaroni panggang creamy dengan campuran keju cheddar & mozzarella asli serta daging sapi cincang tanpa MSG.',
    true,
    false,
    'Susu, Gandum',
    'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'mn-4',
    'Kopi Susu Gula Aren Qalam',
    'Parent''s Coffee & Tea',
    22000,
    'Espresso Arabika Nusantara berpadu dengan susu segar creamy dan manis alami gula aren organik.',
    true,
    true,
    'Susu',
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'mn-5',
    'Matcha Oat Latte',
    'Parent''s Coffee & Tea',
    25000,
    'Pure Uji Matcha Jepang dikocok hangat atau dingin bersama susu oat ramah pencernaan (dairy-free).',
    true,
    false,
    'Oat',
    'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'mn-6',
    'Teh Rempah Hangat Nusantara',
    'Parent''s Coffee & Tea',
    18000,
    'Seduhan teh hitam pilihan dengan kayu manis, kapulaga, serai, dan jahe hangat penenang pikiran.',
    true,
    false,
    'Bebas Alergen',
    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'mn-7',
    'Stik Kentang & Ubi Ungu Panggang',
    'Healthy Snacks',
    18000,
    'Potongan kentang dan ubi ungu panggang oven (bukan digoreng) dengan saus cocolan yogurt honey mustard.',
    true,
    false,
    'Susu (pada saus)',
    'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'mn-8',
    'Paket Baca & Kudapan Berdua',
    'Play & Dine Bundles',
    42000,
    'Paket hemat 1 Kopi Susu Gula Aren Qalam untuk Ayah/Bunda + 1 Mini Pancake Madu & Pisang untuk Si Kecil.',
    true,
    true,
    'Susu, Gandum, Telur',
    'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80'
  )
on conflict (id) do nothing;

-- Seed 6 Koleksi Buku & Board Game
insert into public.play_library (id, title, item_type, age_range, author_or_brand, description, status, location_shelf, image_url)
values
  (
    'pl-1',
    'Topi Daun Kura-Kura Kecil',
    'Book',
    '3-5 Tahun',
    'Pustaka Qalam Cilik',
    'Buku cerita bergambar penuh warna tentang persahabatan kura-kura kecil yang suka berbagi keteduhan di hutan.',
    'Available',
    'Rak A1 - Dongeng Fabel',
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'pl-2',
    'Kisah Nabi & Hewan-Hewan Baik',
    'Book',
    '4-7 Tahun',
    'Seri Teladan Anak',
    'Kumpulan kisah inspiratif kasih sayang para Nabi terhadap hewan dengan ilustrasi cat air yang menenangkan.',
    'Available',
    'Rak A2 - Kisah Teladan',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'pl-3',
    'Ensiklopedia Alam & Cuaca',
    'Book',
    '3-6 Tahun',
    'Sains Cilik Nusantara',
    'Buku interaktif lift-the-flap yang menjawab rasa ingin tahu anak tentang pelangi, hujan, awan, dan musim.',
    'Available',
    'Rak B1 - Sains & Alam',
    'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'pl-4',
    'Ular Tangga Akhlak Raksasa',
    'Board Game',
    '4-7 Tahun',
    'Qalam EduGames',
    'Permainan ular tangga ukuran besar dengan kartu tantangan kebaikan, kata ajaib (tolong, maaf, terima kasih), dan kerja sama.',
    'Available',
    'Lemari Game G1',
    'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'pl-5',
    'Balok Susun Kayu Kota Nusantara',
    'Board Game',
    '3-6 Tahun',
    'KayuKecil Montessori',
    '60 keping balok kayu pinus halus dengan cat water-based aman untuk membangun jembatan, rumah adat, dan taman kota.',
    'Available',
    'Lemari Game G2',
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80'
  ),
  (
    'pl-6',
    'Kartu Tebak Profesi & Kendaraan',
    'Board Game',
    '3-5 Tahun',
    'MainBareng Studio',
    'Kartu flashcard tebal anti-air untuk bermain tebak peran, mencocokkan profesi dengan kendaraannya, dan melatih kosakata.',
    'Available',
    'Lemari Game G3',
    'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?auto=format&fit=crop&w=800&q=80'
  )
on conflict (id) do nothing;
