import { supabase, isSupabaseConfigured } from '../lib/supabase';

export type ZoneCategory = 'Reading Nook' | 'Play & Game Zone' | 'Family Café Area';
export type TableStatus = 'Available' | 'Occupied' | 'Reserved' | 'Maintenance';

export interface ZoneTable {
  id: string;
  table_name: string;
  zone_category: ZoneCategory;
  capacity: number;
  hourly_rate: number;
  status: TableStatus;
  description: string;
  amenities: string[];
  image_url: string;
  created_at?: string;
}

export type MenuCategory =
  | 'Kids Meal'
  | "Parent's Coffee & Tea"
  | 'Healthy Snacks'
  | 'Play & Dine Bundles';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  is_available: boolean;
  is_favorite?: boolean;
  allergens?: string;
  image_url: string;
  created_at?: string;
}

export type LibraryItemType = 'Book' | 'Board Game';
export type LibraryStatus = 'Available' | 'In Use' | 'Maintenance';

export interface PlayLibraryItem {
  id: string;
  title: string;
  item_type: LibraryItemType;
  age_range: string;
  author_or_brand: string;
  description: string;
  status: LibraryStatus;
  location_shelf: string;
  image_url: string;
  created_at?: string;
}

export interface OrderedItem {
  menu_id: string;
  name: string;
  price: number;
  qty: number;
  notes?: string;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Checked-In' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Unpaid' | 'Paid';

export interface BookingOrder {
  id: string;
  booking_code: string;
  parent_name: string;
  child_name: string;
  child_age?: string;
  whatsapp: string;
  visit_date: string;
  time_slot: string;
  duration_hours: number;
  guest_count: number;
  table_id: string;
  table_name: string;
  zone_category: ZoneCategory;
  table_fee: number;
  ordered_items: OrderedItem[];
  fnb_total: number;
  total_amount: number;
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  special_notes?: string;
  created_at: string;
}

const STORAGE_KEYS = {
  ZONES_TABLES: 'little_qalam_zones_tables_v1',
  MENU_ITEMS: 'little_qalam_menu_items_v1',
  PLAY_LIBRARY: 'little_qalam_play_library_v1',
  BOOKINGS_ORDERS: 'little_qalam_bookings_orders_v1',
};

export const INITIAL_ZONES_TABLES: ZoneTable[] = [
  {
    id: 'zt-1',
    table_name: 'Sudut Baca Awan',
    zone_category: 'Reading Nook',
    capacity: 3,
    hourly_rate: 15000,
    status: 'Available',
    description: 'Beanbag lembut dengan karpet bulu hangat dan rak buku cerita bergambar tepat di sebelahnya.',
    amenities: ['Beanbag Anak & Dewasa', 'Lampu Baca Hangat', 'Akses Rak Buku Anak'],
    image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'zt-2',
    table_name: 'Sudut Baca Pohon',
    zone_category: 'Reading Nook',
    capacity: 4,
    hourly_rate: 15000,
    status: 'Available',
    description: 'Area baca lesehan di bawah instalasi pohon kayu edukatif yang tenang dan nyaman untuk mendongeng.',
    amenities: ['Bantal Duduk Lantai', 'Kanopi Pohon Rindang', 'Stopkontak Aman Anak'],
    image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'zt-3',
    table_name: 'Meja Board Game Kura-Kura',
    zone_category: 'Play & Game Zone',
    capacity: 4,
    hourly_rate: 20000,
    status: 'Available',
    description: 'Meja kayu rendah bundar dengan permukaan luas untuk menggelar board game keluarga dan kartu edukasi.',
    amenities: ['Meja Luas Anti-Gores', 'Bebas Pinjam Board Game', 'Bantal Lesehan Empuk'],
    image_url: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'zt-4',
    table_name: 'Meja Sensory & Montessori',
    zone_category: 'Play & Game Zone',
    capacity: 4,
    hourly_rate: 20000,
    status: 'Available',
    description: 'Dilengkapi baki kayu Montessori dan akses ke permainan balok kayu serta alat peraga motorik halus.',
    amenities: ['Tray Montessori', 'Akses Mainan Kayu', 'Kursi Anak Ergonomis'],
    image_url: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'zt-5',
    table_name: 'Meja Kafe Jendela 1',
    zone_category: 'Family Café Area',
    capacity: 4,
    hourly_rate: 0,
    status: 'Available',
    description: 'Meja makan keluarga menghadap taman hijau dengan pencahayaan alami, cocok untuk bersantap dan ngopi santai.',
    amenities: ['Baby High Chair Tersedia', 'Wi-Fi Cepat', 'Pemandangan Taman'],
    image_url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'zt-6',
    table_name: 'Meja Kafe Sofa Keluarga',
    zone_category: 'Family Café Area',
    capacity: 6,
    hourly_rate: 0,
    status: 'Available',
    description: 'Sofa panjang empuk untuk keluarga besar dengan jarak pandang langsung ke area baca dan bermain anak.',
    amenities: ['Sofa Keluarga Luas', 'Pantau Anak dengan Mudah', 'Stopkontak di Tiap Sisi'],
    image_url: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=800&q=80',
  },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'mn-1',
    name: 'Nasi Bento Kura-Kura Kecil',
    category: 'Kids Meal',
    price: 28000,
    description: 'Nasi hangat bentuk kura-kura dengan chicken teriyaki homemade, tamagoyaki lembut, dan brokoli kukus.',
    is_available: true,
    is_favorite: true,
    allergens: 'Telur, Kedelai',
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mn-2',
    name: 'Mini Pancake Madu & Pisang',
    category: 'Kids Meal',
    price: 22000,
    description: 'Pancake gandum mini yang fluffy disajikan dengan irisan pisang segar, buah beri, dan madu hutan murni.',
    is_available: true,
    is_favorite: true,
    allergens: 'Gandum, Susu, Telur',
    image_url: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mn-3',
    name: 'Makaroni Panggang Keju Lumer',
    category: 'Kids Meal',
    price: 25000,
    description: 'Makaroni panggang creamy dengan campuran keju cheddar & mozzarella asli serta daging sapi cincang tanpa MSG.',
    is_available: true,
    is_favorite: false,
    allergens: 'Susu, Gandum',
    image_url: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mn-4',
    name: 'Kopi Susu Gula Aren Qalam',
    category: "Parent's Coffee & Tea",
    price: 22000,
    description: 'Espresso Arabika Nusantara berpadu dengan susu segar creamy dan manis alami gula aren organik.',
    is_available: true,
    is_favorite: true,
    allergens: 'Susu',
    image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mn-5',
    name: 'Matcha Oat Latte',
    category: "Parent's Coffee & Tea",
    price: 25000,
    description: 'Pure Uji Matcha Jepang dikocok hangat atau dingin bersama susu oat ramah pencernaan (dairy-free).',
    is_available: true,
    is_favorite: false,
    allergens: 'Oat',
    image_url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mn-6',
    name: 'Teh Rempah Hangat Nusantara',
    category: "Parent's Coffee & Tea",
    price: 18000,
    description: 'Seduhan teh hitam pilihan dengan kayu manis, kapulaga, serai, dan jahe hangat penenang pikiran.',
    is_available: true,
    is_favorite: false,
    allergens: 'Bebas Alergen',
    image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mn-7',
    name: 'Stik Kentang & Ubi Ungu Panggang',
    category: 'Healthy Snacks',
    price: 18000,
    description: 'Potongan kentang dan ubi ungu panggang oven (bukan digoreng) dengan saus cocolan yogurt honey mustard.',
    is_available: true,
    is_favorite: false,
    allergens: 'Susu (pada saus)',
    image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'mn-8',
    name: 'Paket Baca & Kudapan Berdua',
    category: 'Play & Dine Bundles',
    price: 42000,
    description: 'Paket hemat 1 Kopi Susu Gula Aren Qalam untuk Ayah/Bunda + 1 Mini Pancake Madu & Pisang untuk Si Kecil.',
    is_available: true,
    is_favorite: true,
    allergens: 'Susu, Gandum, Telur',
    image_url: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80',
  },
];

export const INITIAL_PLAY_LIBRARY: PlayLibraryItem[] = [
  {
    id: 'pl-1',
    title: 'Topi Daun Kura-Kura Kecil',
    item_type: 'Book',
    age_range: '3-5 Tahun',
    author_or_brand: 'Pustaka Qalam Cilik',
    description: 'Buku cerita bergambar penuh warna tentang persahabatan kura-kura kecil yang suka berbagi keteduhan di hutan.',
    status: 'Available',
    location_shelf: 'Rak A1 - Dongeng Fabel',
    image_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pl-2',
    title: 'Kisah Nabi & Hewan-Hewan Baik',
    item_type: 'Book',
    age_range: '4-7 Tahun',
    author_or_brand: 'Seri Teladan Anak',
    description: 'Kumpulan kisah inspiratif kasih sayang para Nabi terhadap hewan dengan ilustrasi cat air yang menenangkan.',
    status: 'Available',
    location_shelf: 'Rak A2 - Kisah Teladan',
    image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pl-3',
    title: 'Ensiklopedia Alam & Cuaca',
    item_type: 'Book',
    age_range: '3-6 Tahun',
    author_or_brand: 'Sains Cilik Nusantara',
    description: 'Buku interaktif lift-the-flap yang menjawab rasa ingin tahu anak tentang pelangi, hujan, awan, dan musim.',
    status: 'Available',
    location_shelf: 'Rak B1 - Sains & Alam',
    image_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pl-4',
    title: 'Ular Tangga Akhlak Raksasa',
    item_type: 'Board Game',
    age_range: '4-7 Tahun',
    author_or_brand: 'Qalam EduGames',
    description: 'Permainan ular tangga ukuran besar dengan kartu tantangan kebaikan, kata ajaib (tolong, maaf, terima kasih), dan kerja sama.',
    status: 'Available',
    location_shelf: 'Lemari Game G1',
    image_url: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pl-5',
    title: 'Balok Susun Kayu Kota Nusantara',
    item_type: 'Board Game',
    age_range: '3-6 Tahun',
    author_or_brand: 'KayuKecil Montessori',
    description: '60 keping balok kayu pinus halus dengan cat water-based aman untuk membangun jembatan, rumah adat, dan taman kota.',
    status: 'Available',
    location_shelf: 'Lemari Game G2',
    image_url: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pl-6',
    title: 'Kartu Tebak Profesi & Kendaraan',
    item_type: 'Board Game',
    age_range: '3-5 Tahun',
    author_or_brand: 'MainBareng Studio',
    description: 'Kartu flashcard tebal anti-air untuk bermain tebak peran, mencocokkan profesi dengan kendaraannya, dan melatih kosakata.',
    status: 'Available',
    location_shelf: 'Lemari Game G3',
    image_url: 'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?auto=format&fit=crop&w=800&q=80',
  },
];

export const INITIAL_BOOKINGS_ORDERS: BookingOrder[] = [
  {
    id: 'bk-101',
    booking_code: 'LQ-202501',
    parent_name: 'Bunda Nadia Putri',
    child_name: 'Azzam',
    child_age: '5 Tahun',
    whatsapp: '081234567890',
    visit_date: new Date().toISOString().split('T')[0],
    time_slot: '10:00 - 12:00',
    duration_hours: 2,
    guest_count: 2,
    table_id: 'zt-1',
    table_name: 'Sudut Baca Awan',
    zone_category: 'Reading Nook',
    table_fee: 30000,
    ordered_items: [
      {
        menu_id: 'mn-8',
        name: 'Paket Baca & Kudapan Berdua',
        price: 42000,
        qty: 1,
      },
      {
        menu_id: 'mn-1',
        name: 'Nasi Bento Kura-Kura Kecil',
        price: 28000,
        qty: 1,
      },
    ],
    fnb_total: 70000,
    total_amount: 100000,
    booking_status: 'Confirmed',
    payment_status: 'Unpaid',
    special_notes: 'Mohon siapkan kursi bantal tambahan untuk si kecil.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'bk-102',
    booking_code: 'LQ-202502',
    parent_name: 'Ayah Reza Pratama',
    child_name: 'Kinara',
    child_age: '4 Tahun',
    whatsapp: '081398765432',
    visit_date: new Date().toISOString().split('T')[0],
    time_slot: '14:00 - 16:00',
    duration_hours: 2,
    guest_count: 3,
    table_id: 'zt-3',
    table_name: 'Meja Board Game Kura-Kura',
    zone_category: 'Play & Game Zone',
    table_fee: 40000,
    ordered_items: [
      {
        menu_id: 'mn-4',
        name: 'Kopi Susu Gula Aren Qalam',
        price: 22000,
        qty: 2,
      },
      {
        menu_id: 'mn-7',
        name: 'Stik Kentang & Ubi Ungu Panggang',
        price: 18000,
        qty: 1,
      },
    ],
    fnb_total: 62000,
    total_amount: 102000,
    booking_status: 'Checked-In',
    payment_status: 'Paid',
    special_notes: 'Ingin pinjam Ular Tangga Akhlak Raksasa.',
    created_at: new Date().toISOString(),
  },
];

function getLocalData<T>(key: string, seed: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    return parsed as T[];
  } catch {
    return seed;
  }
}

function setLocalData<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('Gagal menyimpan ke localStorage:', err);
  }
}

export function formatRupiah(amount: number): string {
  if (amount === 0) return 'Rp0 (Gratis Meja)';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRupiahNumber(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateBookingCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `LQ-${randomDigits}`;
}

export const cafeService = {
  isUsingSupabase(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  // ==================== 1. ZONES & TABLES (zones_tables) ====================
  async getZonesTables(): Promise<ZoneTable[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('zones_tables')
          .select('*')
          .order('id', { ascending: true });
        if (!error && data && data.length > 0) {
          return data as ZoneTable[];
        }
      } catch (err) {
        console.warn('Supabase zones_tables fallback ke localStorage:', err);
      }
    }
    return getLocalData<ZoneTable>(STORAGE_KEYS.ZONES_TABLES, INITIAL_ZONES_TABLES);
  },

  async createZoneTable(payload: Omit<ZoneTable, 'id'>): Promise<ZoneTable> {
    const newItem: ZoneTable = {
      ...payload,
      id: `zt-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('zones_tables')
          .insert([newItem])
          .select()
          .single();
        if (!error && data) return data as ZoneTable;
      } catch (err) {
        console.warn('Supabase createZoneTable fallback:', err);
      }
    }

    const current = getLocalData<ZoneTable>(STORAGE_KEYS.ZONES_TABLES, INITIAL_ZONES_TABLES);
    const updated = [...current, newItem];
    setLocalData(STORAGE_KEYS.ZONES_TABLES, updated);
    return newItem;
  },

  async updateZoneTable(id: string, updates: Partial<ZoneTable>): Promise<ZoneTable | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('zones_tables')
          .update(updates)
          .eq('id', id)
          .select()
          .single();
        if (!error && data) return data as ZoneTable;
      } catch (err) {
        console.warn('Supabase updateZoneTable fallback:', err);
      }
    }

    const current = getLocalData<ZoneTable>(STORAGE_KEYS.ZONES_TABLES, INITIAL_ZONES_TABLES);
    let updatedItem: ZoneTable | null = null;
    const updated = current.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...updates };
        return updatedItem;
      }
      return item;
    });
    setLocalData(STORAGE_KEYS.ZONES_TABLES, updated);
    return updatedItem;
  },

  async deleteZoneTable(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('zones_tables').delete().eq('id', id);
        if (!error) return true;
      } catch (err) {
        console.warn('Supabase deleteZoneTable fallback:', err);
      }
    }

    const current = getLocalData<ZoneTable>(STORAGE_KEYS.ZONES_TABLES, INITIAL_ZONES_TABLES);
    const updated = current.filter((item) => item.id !== id);
    setLocalData(STORAGE_KEYS.ZONES_TABLES, updated);
    return true;
  },

  // ==================== 2. MENU ITEMS (menu_items) ====================
  async getMenuItems(): Promise<MenuItem[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('menu_items')
          .select('*')
          .order('id', { ascending: true });
        if (!error && data && data.length > 0) {
          return data as MenuItem[];
        }
      } catch (err) {
        console.warn('Supabase menu_items fallback ke localStorage:', err);
      }
    }
    return getLocalData<MenuItem>(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
  },

  async createMenuItem(payload: Omit<MenuItem, 'id'>): Promise<MenuItem> {
    const newItem: MenuItem = {
      ...payload,
      id: `mn-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('menu_items')
          .insert([newItem])
          .select()
          .single();
        if (!error && data) return data as MenuItem;
      } catch (err) {
        console.warn('Supabase createMenuItem fallback:', err);
      }
    }

    const current = getLocalData<MenuItem>(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
    const updated = [...current, newItem];
    setLocalData(STORAGE_KEYS.MENU_ITEMS, updated);
    return newItem;
  },

  async updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('menu_items')
          .update(updates)
          .eq('id', id)
          .select()
          .single();
        if (!error && data) return data as MenuItem;
      } catch (err) {
        console.warn('Supabase updateMenuItem fallback:', err);
      }
    }

    const current = getLocalData<MenuItem>(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
    let updatedItem: MenuItem | null = null;
    const updated = current.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...updates };
        return updatedItem;
      }
      return item;
    });
    setLocalData(STORAGE_KEYS.MENU_ITEMS, updated);
    return updatedItem;
  },

  async deleteMenuItem(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('menu_items').delete().eq('id', id);
        if (!error) return true;
      } catch (err) {
        console.warn('Supabase deleteMenuItem fallback:', err);
      }
    }

    const current = getLocalData<MenuItem>(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
    const updated = current.filter((item) => item.id !== id);
    setLocalData(STORAGE_KEYS.MENU_ITEMS, updated);
    return true;
  },

  // ==================== 3. PLAY LIBRARY (play_library) ====================
  async getPlayLibrary(): Promise<PlayLibraryItem[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('play_library')
          .select('*')
          .order('id', { ascending: true });
        if (!error && data && data.length > 0) {
          return data as PlayLibraryItem[];
        }
      } catch (err) {
        console.warn('Supabase play_library fallback ke localStorage:', err);
      }
    }
    return getLocalData<PlayLibraryItem>(STORAGE_KEYS.PLAY_LIBRARY, INITIAL_PLAY_LIBRARY);
  },

  async createPlayLibraryItem(payload: Omit<PlayLibraryItem, 'id'>): Promise<PlayLibraryItem> {
    const newItem: PlayLibraryItem = {
      ...payload,
      id: `pl-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('play_library')
          .insert([newItem])
          .select()
          .single();
        if (!error && data) return data as PlayLibraryItem;
      } catch (err) {
        console.warn('Supabase createPlayLibraryItem fallback:', err);
      }
    }

    const current = getLocalData<PlayLibraryItem>(STORAGE_KEYS.PLAY_LIBRARY, INITIAL_PLAY_LIBRARY);
    const updated = [...current, newItem];
    setLocalData(STORAGE_KEYS.PLAY_LIBRARY, updated);
    return newItem;
  },

  async updatePlayLibraryItem(
    id: string,
    updates: Partial<PlayLibraryItem>
  ): Promise<PlayLibraryItem | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('play_library')
          .update(updates)
          .eq('id', id)
          .select()
          .single();
        if (!error && data) return data as PlayLibraryItem;
      } catch (err) {
        console.warn('Supabase updatePlayLibraryItem fallback:', err);
      }
    }

    const current = getLocalData<PlayLibraryItem>(STORAGE_KEYS.PLAY_LIBRARY, INITIAL_PLAY_LIBRARY);
    let updatedItem: PlayLibraryItem | null = null;
    const updated = current.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...updates };
        return updatedItem;
      }
      return item;
    });
    setLocalData(STORAGE_KEYS.PLAY_LIBRARY, updated);
    return updatedItem;
  },

  async deletePlayLibraryItem(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('play_library').delete().eq('id', id);
        if (!error) return true;
      } catch (err) {
        console.warn('Supabase deletePlayLibraryItem fallback:', err);
      }
    }

    const current = getLocalData<PlayLibraryItem>(STORAGE_KEYS.PLAY_LIBRARY, INITIAL_PLAY_LIBRARY);
    const updated = current.filter((item) => item.id !== id);
    setLocalData(STORAGE_KEYS.PLAY_LIBRARY, updated);
    return true;
  },

  // ==================== 4. BOOKINGS & ORDERS (bookings_orders) ====================
  async getBookingsOrders(): Promise<BookingOrder[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('bookings_orders')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          return data as BookingOrder[];
        }
      } catch (err) {
        console.warn('Supabase bookings_orders fallback ke localStorage:', err);
      }
    }
    return getLocalData<BookingOrder>(STORAGE_KEYS.BOOKINGS_ORDERS, INITIAL_BOOKINGS_ORDERS);
  },

  async findBookingsByCodeOrPhone(query: string): Promise<BookingOrder[]> {
    const clean = query.trim().toLowerCase();
    if (!clean) return [];

    const allBookings = await this.getBookingsOrders();
    const digitsOnlyQuery = clean.replace(/[^0-9]/g, '');

    return allBookings.filter((b) => {
      const codeMatch = b.booking_code.toLowerCase().includes(clean);
      const bPhoneDigits = b.whatsapp.replace(/[^0-9]/g, '');
      const phoneMatch =
        digitsOnlyQuery.length >= 4 && bPhoneDigits.includes(digitsOnlyQuery);
      const nameMatch = b.parent_name.toLowerCase().includes(clean);
      return codeMatch || phoneMatch || nameMatch;
    });
  },

  async createBookingOrder(
    payload: Omit<BookingOrder, 'id' | 'booking_code' | 'created_at'> & {
      booking_code?: string;
    }
  ): Promise<BookingOrder> {
    const newBooking: BookingOrder = {
      ...payload,
      id: `bk-${Date.now()}`,
      booking_code: payload.booking_code || generateBookingCode(),
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('bookings_orders')
          .insert([newBooking])
          .select()
          .single();
        if (!error && data) return data as BookingOrder;
      } catch (err) {
        console.warn('Supabase createBookingOrder fallback:', err);
      }
    }

    const current = getLocalData<BookingOrder>(
      STORAGE_KEYS.BOOKINGS_ORDERS,
      INITIAL_BOOKINGS_ORDERS
    );
    const updated = [newBooking, ...current];
    setLocalData(STORAGE_KEYS.BOOKINGS_ORDERS, updated);
    return newBooking;
  },

  async updateBookingOrder(
    id: string,
    updates: Partial<BookingOrder>
  ): Promise<BookingOrder | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('bookings_orders')
          .update(updates)
          .eq('id', id)
          .select()
          .single();
        if (!error && data) return data as BookingOrder;
      } catch (err) {
        console.warn('Supabase updateBookingOrder fallback:', err);
      }
    }

    const current = getLocalData<BookingOrder>(
      STORAGE_KEYS.BOOKINGS_ORDERS,
      INITIAL_BOOKINGS_ORDERS
    );
    let updatedBooking: BookingOrder | null = null;
    const updated = current.map((item) => {
      if (item.id === id) {
        updatedBooking = { ...item, ...updates };
        return updatedBooking;
      }
      return item;
    });
    setLocalData(STORAGE_KEYS.BOOKINGS_ORDERS, updated);
    return updatedBooking;
  },

  async addItemsToBooking(
    bookingId: string,
    itemsToAdd: { menuItem: MenuItem; qty: number }[]
  ): Promise<BookingOrder | null> {
    const allBookings = await this.getBookingsOrders();
    const target = allBookings.find((b) => b.id === bookingId);
    if (!target) return null;

    const mergedItems: OrderedItem[] = [...(target.ordered_items || [])];

    for (const entry of itemsToAdd) {
      if (entry.qty <= 0) continue;
      const existingIndex = mergedItems.findIndex(
        (i) => i.menu_id === entry.menuItem.id
      );
      if (existingIndex > -1) {
        mergedItems[existingIndex] = {
          ...mergedItems[existingIndex],
          qty: mergedItems[existingIndex].qty + entry.qty,
        };
      } else {
        mergedItems.push({
          menu_id: entry.menuItem.id,
          name: entry.menuItem.name,
          price: entry.menuItem.price,
          qty: entry.qty,
        });
      }
    }

    const newFnbTotal = mergedItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );
    const newTotalAmount = (target.table_fee || 0) + newFnbTotal;

    return this.updateBookingOrder(bookingId, {
      ordered_items: mergedItems,
      fnb_total: newFnbTotal,
      total_amount: newTotalAmount,
    });
  },

  async deleteBookingOrder(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('bookings_orders')
          .delete()
          .eq('id', id);
        if (!error) return true;
      } catch (err) {
        console.warn('Supabase deleteBookingOrder fallback:', err);
      }
    }

    const current = getLocalData<BookingOrder>(
      STORAGE_KEYS.BOOKINGS_ORDERS,
      INITIAL_BOOKINGS_ORDERS
    );
    const updated = current.filter((item) => item.id !== id);
    setLocalData(STORAGE_KEYS.BOOKINGS_ORDERS, updated);
    return true;
  },

  resetLocalDemoData(): void {
    setLocalData(STORAGE_KEYS.ZONES_TABLES, INITIAL_ZONES_TABLES);
    setLocalData(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
    setLocalData(STORAGE_KEYS.PLAY_LIBRARY, INITIAL_PLAY_LIBRARY);
    setLocalData(STORAGE_KEYS.BOOKINGS_ORDERS, INITIAL_BOOKINGS_ORDERS);
  },
};
