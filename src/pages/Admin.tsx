import React, { useEffect, useMemo, useState } from 'react';
import {
  Lock,
  LogOut,
  Database,
  HardDrive,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Armchair,
  UtensilsCrossed,
  CalendarCheck,
  BookOpen,
  Search,
  Eye,
  EyeOff,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import {
  cafeService,
  formatRupiah,
  formatRupiahNumber,
} from '../services/cafeService';
import type {
  ZoneTable,
  ZoneCategory,
  TableStatus,
  MenuItem,
  MenuCategory,
  BookingOrder,
  BookingStatus,
  PaymentStatus,
  PlayLibraryItem,
  LibraryItemType,
  LibraryStatus,
} from '../services/cafeService';

type AdminTab = 'tables' | 'menu' | 'bookings' | 'library';

const ADMIN_PIN = '1234';
const AUTH_STORAGE_KEY = 'little_qalam_admin_auth_v1';

const ZONE_CATEGORIES: ZoneCategory[] = [
  'Reading Nook',
  'Play & Game Zone',
  'Family Café Area',
];

const TABLE_STATUSES: TableStatus[] = ['Available', 'Occupied', 'Maintenance'];

const MENU_CATEGORIES: MenuCategory[] = [
  'Kids Meal',
  "Parent's Coffee & Tea",
  'Healthy Snacks',
  'Play & Dine Bundles',
];

const BOOKING_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'Checked-In',
  'Completed',
  'Cancelled',
];

const LIBRARY_TYPES: LibraryItemType[] = ['Book', 'Board Game'];
const LIBRARY_STATUSES: LibraryStatus[] = ['Available', 'In Use'];

const DEFAULT_TABLE_IMAGE =
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80';
const DEFAULT_MENU_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
const DEFAULT_LIBRARY_IMAGE =
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80';

function getTableStatusBadge(status: TableStatus): string {
  switch (status) {
    case 'Available':
      return 'bg-[#5F7A61]/15 text-[#5F7A61] border-[#5F7A61]/30';
    case 'Occupied':
      return 'bg-[#D97757]/15 text-[#D97757] border-[#D97757]/30';
    case 'Reserved':
      return 'bg-[#E6B325]/20 text-[#9b740d] border-[#E6B325]/40';
    case 'Maintenance':
      return 'bg-slate-200 text-slate-700 border-slate-300';
  }
}

function getBookingStatusBadge(status: BookingStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-[#E6B325]/20 text-[#9b740d] border-[#E6B325]/40';
    case 'Confirmed':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'Checked-In':
      return 'bg-[#5F7A61]/15 text-[#5F7A61] border-[#5F7A61]/30';
    case 'Completed':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-700 border-rose-200';
  }
}

function getNextBookingStatus(current: BookingStatus): BookingStatus | null {
  switch (current) {
    case 'Pending':
      return 'Confirmed';
    case 'Confirmed':
      return 'Checked-In';
    case 'Checked-In':
      return 'Completed';
    default:
      return null;
  }
}

export const Admin: React.FC = () => {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');

  // Connection & UI state
  const isSupabase = cafeService.isUsingSupabase();
  const [activeTab, setActiveTab] = useState<AdminTab>('tables');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Data state
  const [tables, setTables] = useState<ZoneTable[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [bookings, setBookings] = useState<BookingOrder[]>([]);
  const [libraryItems, setLibraryItems] = useState<PlayLibraryItem[]>([]);

  // Bookings filter state
  const [bookingDateFilter, setBookingDateFilter] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('ALL');
  const [bookingSearch, setBookingSearch] = useState('');

  // Modal state: Table
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<ZoneTable | null>(null);
  const [tableForm, setTableForm] = useState({
    table_name: '',
    zone_category: 'Reading Nook' as ZoneCategory,
    capacity: 4,
    hourly_rate: 15000,
    status: 'Available' as TableStatus,
    description: '',
    amenitiesText: '',
    image_url: DEFAULT_TABLE_IMAGE,
  });

  // Modal state: Menu
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [menuForm, setMenuForm] = useState({
    name: '',
    category: 'Kids Meal' as MenuCategory,
    price: 25000,
    description: '',
    is_available: true,
    is_favorite: false,
    allergens: '',
    image_url: DEFAULT_MENU_IMAGE,
  });

  // Modal state: Booking (Create)
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    parent_name: '',
    child_name: '',
    child_age: '',
    whatsapp: '',
    visit_date: new Date().toISOString().split('T')[0],
    time_slot: '10:00 - 12:00',
    duration_hours: 2,
    guest_count: 2,
    table_id: '',
    booking_status: 'Pending' as BookingStatus,
    payment_status: 'Unpaid' as PaymentStatus,
    special_notes: '',
  });

  // Modal state: Library
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [editingLibrary, setEditingLibrary] = useState<PlayLibraryItem | null>(null);
  const [libraryForm, setLibraryForm] = useState({
    title: '',
    item_type: 'Book' as LibraryItemType,
    age_range: '3-6 Tahun',
    author_or_brand: '',
    description: '',
    status: 'Available' as LibraryStatus,
    location_shelf: '',
    image_url: DEFAULT_LIBRARY_IMAGE,
  });

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [z, m, b, l] = await Promise.all([
        cafeService.getZonesTables(),
        cafeService.getMenuItems(),
        cafeService.getBookingsOrders(),
        cafeService.getPlayLibrary(),
      ]);
      setTables(z);
      setMenuItems(m);
      setBookings(b);
      setLibraryItems(l);
    } catch {
      showToast('error', 'Gagal memuat data dari layanan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors
      }
      setIsAuthenticated(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('PIN salah. Silakan masukkan PIN admin yang benar.');
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(false);
  };

  // ==================== 1. TABLES CRUD ====================
  const openCreateTable = () => {
    setEditingTable(null);
    setTableForm({
      table_name: '',
      zone_category: 'Reading Nook',
      capacity: 4,
      hourly_rate: 15000,
      status: 'Available',
      description: '',
      amenitiesText: 'Bantal Duduk, Lampu Baca Hangat',
      image_url: DEFAULT_TABLE_IMAGE,
    });
    setTableModalOpen(true);
  };

  const openEditTable = (t: ZoneTable) => {
    setEditingTable(t);
    setTableForm({
      table_name: t.table_name,
      zone_category: t.zone_category,
      capacity: t.capacity,
      hourly_rate: t.hourly_rate,
      status: t.status,
      description: t.description,
      amenitiesText: (t.amenities || []).join(', '),
      image_url: t.image_url || DEFAULT_TABLE_IMAGE,
    });
    setTableModalOpen(true);
  };

  const handleSaveTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableForm.table_name.trim()) return;

    const amenities = tableForm.amenitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      table_name: tableForm.table_name.trim(),
      zone_category: tableForm.zone_category,
      capacity: Math.max(1, Number(tableForm.capacity) || 1),
      hourly_rate: Math.max(0, Number(tableForm.hourly_rate) || 0),
      status: tableForm.status,
      description: tableForm.description.trim() || 'Area nyaman untuk membaca dan bermain.',
      amenities,
      image_url: tableForm.image_url.trim() || DEFAULT_TABLE_IMAGE,
    };

    if (editingTable) {
      const updated = await cafeService.updateZoneTable(editingTable.id, payload);
      if (updated) {
        setTables((prev) => prev.map((item) => (item.id === editingTable.id ? updated : item)));
        showToast('success', `Meja "${updated.table_name}" berhasil diperbarui.`);
      }
    } else {
      const created = await cafeService.createZoneTable(payload);
      setTables((prev) => [...prev, created]);
      showToast('success', `Meja "${created.table_name}" berhasil ditambahkan.`);
    }
    setTableModalOpen(false);
  };

  const handleQuickTableStatus = async (id: string, status: TableStatus) => {
    const updated = await cafeService.updateZoneTable(id, { status });
    if (updated) {
      setTables((prev) => prev.map((t) => (t.id === id ? updated : t)));
      showToast('success', `Status ${updated.table_name} diubah menjadi ${status}.`);
    }
  };

  const handleDeleteTable = async (t: ZoneTable) => {
    if (!window.confirm(`Hapus meja "${t.table_name}"?`)) return;
    const ok = await cafeService.deleteZoneTable(t.id);
    if (ok) {
      setTables((prev) => prev.filter((item) => item.id !== t.id));
      showToast('success', `Meja "${t.table_name}" dihapus.`);
    }
  };

  // ==================== 2. MENU CRUD ====================
  const openCreateMenu = () => {
    setEditingMenu(null);
    setMenuForm({
      name: '',
      category: 'Kids Meal',
      price: 25000,
      description: '',
      is_available: true,
      is_favorite: false,
      allergens: '',
      image_url: DEFAULT_MENU_IMAGE,
    });
    setMenuModalOpen(true);
  };

  const openEditMenu = (m: MenuItem) => {
    setEditingMenu(m);
    setMenuForm({
      name: m.name,
      category: m.category,
      price: m.price,
      description: m.description,
      is_available: m.is_available,
      is_favorite: Boolean(m.is_favorite),
      allergens: m.allergens || '',
      image_url: m.image_url || DEFAULT_MENU_IMAGE,
    });
    setMenuModalOpen(true);
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuForm.name.trim()) return;

    const payload = {
      name: menuForm.name.trim(),
      category: menuForm.category,
      price: Math.max(0, Number(menuForm.price) || 0),
      description: menuForm.description.trim() || 'Sajian segar ramah anak & keluarga.',
      is_available: menuForm.is_available,
      is_favorite: menuForm.is_favorite,
      allergens: menuForm.allergens.trim() || undefined,
      image_url: menuForm.image_url.trim() || DEFAULT_MENU_IMAGE,
    };

    if (editingMenu) {
      const updated = await cafeService.updateMenuItem(editingMenu.id, payload);
      if (updated) {
        setMenuItems((prev) => prev.map((item) => (item.id === editingMenu.id ? updated : item)));
        showToast('success', `Menu "${updated.name}" berhasil diperbarui.`);
      }
    } else {
      const created = await cafeService.createMenuItem(payload);
      setMenuItems((prev) => [...prev, created]);
      showToast('success', `Menu "${created.name}" berhasil ditambahkan.`);
    }
    setMenuModalOpen(false);
  };

  const handleToggleMenuAvailability = async (m: MenuItem) => {
    const updated = await cafeService.updateMenuItem(m.id, {
      is_available: !m.is_available,
    });
    if (updated) {
      setMenuItems((prev) => prev.map((item) => (item.id === m.id ? updated : item)));
      showToast(
        'success',
        `"${updated.name}" ditandai ${updated.is_available ? 'Tersedia' : 'Habis'}.`
      );
    }
  };

  const handleDeleteMenu = async (m: MenuItem) => {
    if (!window.confirm(`Hapus menu "${m.name}"?`)) return;
    const ok = await cafeService.deleteMenuItem(m.id);
    if (ok) {
      setMenuItems((prev) => prev.filter((item) => item.id !== m.id));
      showToast('success', `Menu "${m.name}" dihapus.`);
    }
  };

  // ==================== 3. BOOKINGS CRUD ====================
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchDate = !bookingDateFilter || b.visit_date === bookingDateFilter;
      const matchStatus =
        bookingStatusFilter === 'ALL' || b.booking_status === bookingStatusFilter;
      const q = bookingSearch.trim().toLowerCase();
      const matchQuery =
        !q ||
        b.booking_code.toLowerCase().includes(q) ||
        b.parent_name.toLowerCase().includes(q) ||
        b.child_name.toLowerCase().includes(q) ||
        b.whatsapp.toLowerCase().includes(q);
      return matchDate && matchStatus && matchQuery;
    });
  }, [bookings, bookingDateFilter, bookingStatusFilter, bookingSearch]);

  const openCreateBooking = () => {
    const firstTable = tables[0];
    setBookingForm({
      parent_name: '',
      child_name: '',
      child_age: '',
      whatsapp: '',
      visit_date: new Date().toISOString().split('T')[0],
      time_slot: '10:00 - 12:00',
      duration_hours: 2,
      guest_count: 2,
      table_id: firstTable?.id || '',
      booking_status: 'Pending',
      payment_status: 'Unpaid',
      special_notes: '',
    });
    setBookingModalOpen(true);
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.parent_name.trim() || !bookingForm.whatsapp.trim()) return;

    const selectedTable = tables.find((t) => t.id === bookingForm.table_id) || tables[0];
    const duration = Math.max(1, Number(bookingForm.duration_hours) || 1);
    const tableFee = (selectedTable?.hourly_rate || 0) * duration;

    const created = await cafeService.createBookingOrder({
      parent_name: bookingForm.parent_name.trim(),
      child_name: bookingForm.child_name.trim() || '-',
      child_age: bookingForm.child_age.trim() || undefined,
      whatsapp: bookingForm.whatsapp.trim(),
      visit_date: bookingForm.visit_date,
      time_slot: bookingForm.time_slot,
      duration_hours: duration,
      guest_count: Math.max(1, Number(bookingForm.guest_count) || 1),
      table_id: selectedTable?.id || 'zt-1',
      table_name: selectedTable?.table_name || 'Sudut Baca Awan',
      zone_category: selectedTable?.zone_category || 'Reading Nook',
      table_fee: tableFee,
      ordered_items: [],
      fnb_total: 0,
      total_amount: tableFee,
      booking_status: bookingForm.booking_status,
      payment_status: bookingForm.payment_status,
      special_notes: bookingForm.special_notes.trim() || undefined,
    });

    setBookings((prev) => [created, ...prev]);
    setBookingModalOpen(false);
    showToast('success', `Reservasi ${created.booking_code} berhasil dibuat.`);
  };

  const handleBookingStatusChange = async (id: string, booking_status: BookingStatus) => {
    const updated = await cafeService.updateBookingOrder(id, { booking_status });
    if (updated) {
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      showToast('success', `Status ${updated.booking_code} diubah ke ${booking_status}.`);
    }
  };

  const handleTogglePaymentStatus = async (b: BookingOrder) => {
    const nextPayment: PaymentStatus = b.payment_status === 'Paid' ? 'Unpaid' : 'Paid';
    const updated = await cafeService.updateBookingOrder(b.id, {
      payment_status: nextPayment,
    });
    if (updated) {
      setBookings((prev) => prev.map((item) => (item.id === b.id ? updated : item)));
      showToast('success', `Pembayaran ${updated.booking_code}: ${nextPayment}.`);
    }
  };

  const handleDeleteBooking = async (b: BookingOrder) => {
    if (!window.confirm(`Hapus reservasi ${b.booking_code} (${b.parent_name})?`)) return;
    const ok = await cafeService.deleteBookingOrder(b.id);
    if (ok) {
      setBookings((prev) => prev.filter((item) => item.id !== b.id));
      showToast('success', `Reservasi ${b.booking_code} dihapus.`);
    }
  };

  // ==================== 4. PLAY LIBRARY CRUD ====================
  const openCreateLibrary = () => {
    setEditingLibrary(null);
    setLibraryForm({
      title: '',
      item_type: 'Book',
      age_range: '3-6 Tahun',
      author_or_brand: '',
      description: '',
      status: 'Available',
      location_shelf: '',
      image_url: DEFAULT_LIBRARY_IMAGE,
    });
    setLibraryModalOpen(true);
  };

  const openEditLibrary = (item: PlayLibraryItem) => {
    setEditingLibrary(item);
    setLibraryForm({
      title: item.title,
      item_type: item.item_type,
      age_range: item.age_range,
      author_or_brand: item.author_or_brand,
      description: item.description,
      status: item.status === 'Maintenance' ? 'In Use' : item.status,
      location_shelf: item.location_shelf,
      image_url: item.image_url || DEFAULT_LIBRARY_IMAGE,
    });
    setLibraryModalOpen(true);
  };

  const handleSaveLibrary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!libraryForm.title.trim()) return;

    const payload = {
      title: libraryForm.title.trim(),
      item_type: libraryForm.item_type,
      age_range: libraryForm.age_range.trim() || '3-6 Tahun',
      author_or_brand: libraryForm.author_or_brand.trim() || 'Koleksi Little Qalam',
      description: libraryForm.description.trim() || 'Koleksi edukatif untuk anak & keluarga.',
      status: libraryForm.status,
      location_shelf: libraryForm.location_shelf.trim() || 'Rak Utama',
      image_url: libraryForm.image_url.trim() || DEFAULT_LIBRARY_IMAGE,
    };

    if (editingLibrary) {
      const updated = await cafeService.updatePlayLibraryItem(editingLibrary.id, payload);
      if (updated) {
        setLibraryItems((prev) =>
          prev.map((item) => (item.id === editingLibrary.id ? updated : item))
        );
        showToast('success', `"${updated.title}" berhasil diperbarui.`);
      }
    } else {
      const created = await cafeService.createPlayLibraryItem(payload);
      setLibraryItems((prev) => [...prev, created]);
      showToast('success', `"${created.title}" berhasil ditambahkan.`);
    }
    setLibraryModalOpen(false);
  };

  const handleToggleLibraryStatus = async (item: PlayLibraryItem) => {
    const nextStatus: LibraryStatus = item.status === 'Available' ? 'In Use' : 'Available';
    const updated = await cafeService.updatePlayLibraryItem(item.id, { status: nextStatus });
    if (updated) {
      setLibraryItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
      showToast('success', `"${updated.title}" sekarang ${nextStatus}.`);
    }
  };

  const handleDeleteLibrary = async (item: PlayLibraryItem) => {
    if (!window.confirm(`Hapus koleksi "${item.title}"?`)) return;
    const ok = await cafeService.deletePlayLibraryItem(item.id);
    if (ok) {
      setLibraryItems((prev) => prev.filter((x) => x.id !== item.id));
      showToast('success', `"${item.title}" dihapus.`);
    }
  };

  const handleResetDemo = async () => {
    if (
      !window.confirm(
        'Reset data lokal ke data demo awal? (Hanya berpengaruh pada Mode Lokal / localStorage)'
      )
    )
      return;
    cafeService.resetLocalDemoData();
    await loadAllData();
    showToast('success', 'Data demo lokal berhasil dikembalikan.');
  };

  // ==================== LOGIN SCREEN ====================
  if (!isAuthenticated) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#5F7A61]/20 shadow-lg p-7 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-[#5F7A61]/15 text-[#5F7A61] flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isSupabase
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {isSupabase ? (
                <>
                  <Database className="w-3.5 h-3.5" /> Terhubung ke Supabase
                </>
              ) : (
                <>
                  <HardDrive className="w-3.5 h-3.5" /> Mode Lokal
                </>
              )}
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#2D312E]">Admin Little Qalam</h1>
            <p className="text-sm text-[#2D312E]/70">
              Masukkan PIN staf untuk mengelola meja, menu kafe, reservasi, dan koleksi buku/game.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-pin" className="block text-sm font-semibold text-[#2D312E]">
                PIN Akses Admin
              </label>
              <div className="relative">
                <input
                  id="admin-pin"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={10}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  placeholder="Masukkan PIN (1234)"
                  className="w-full px-4 py-3 pr-11 rounded-2xl border border-[#5F7A61]/25 bg-[#FDFBF7] text-[#2D312E] tracking-widest font-semibold focus:outline-none focus:ring-2 focus:ring-[#5F7A61]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2D312E]/50 hover:text-[#2D312E]"
                  aria-label="Tampilkan atau sembunyikan PIN"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pinError && (
                <p className="text-xs text-rose-600 flex items-center gap-1 pt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{pinError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#5F7A61] hover:bg-[#4e6750] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              Masuk ke Panel Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==================== ADMIN DASHBOARD ====================
  const tabs: { id: AdminTab; label: string; count: number; icon: React.ElementType }[] = [
    { id: 'tables', label: 'Meja & Zona', count: tables.length, icon: Armchair },
    { id: 'menu', label: 'Menu F&B', count: menuItems.length, icon: UtensilsCrossed },
    { id: 'bookings', label: 'Reservasi & Pesanan', count: bookings.length, icon: CalendarCheck },
    { id: 'library', label: 'Buku & Board Game', count: libraryItems.length, icon: BookOpen },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-[#2D312E] text-[#FDFBF7] border-[#5F7A61]'
              : 'bg-rose-600 text-white border-rose-700'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#E6B325] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-white rounded-3xl border border-[#5F7A61]/15 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#2D312E]">Panel Admin Little Qalam</h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isSupabase
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {isSupabase ? (
                <>
                  <Database className="w-3.5 h-3.5" /> Terhubung ke Supabase
                </>
              ) : (
                <>
                  <HardDrive className="w-3.5 h-3.5" /> Mode Lokal
                </>
              )}
            </span>
          </div>
          <p className="text-sm text-[#2D312E]/70">
            Kelola ketersediaan meja, menu F&B, status reservasi tamu, dan pustaka mainan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isSupabase && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold border border-[#5F7A61]/25 text-[#2D312E]/80 hover:bg-[#5F7A61]/10 transition-colors cursor-pointer"
              title="Kembalikan data demo awal di localStorage"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          )}
          <button
            type="button"
            onClick={loadAllData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold border border-[#5F7A61]/25 bg-[#FDFBF7] text-[#2D312E] hover:bg-[#5F7A61]/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold bg-[#D97757] hover:bg-[#c56748] text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#5F7A61] text-white shadow-sm'
                  : 'bg-white text-[#2D312E]/80 border border-[#5F7A61]/15 hover:bg-[#5F7A61]/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  active ? 'bg-white/20 text-white' : 'bg-[#5F7A61]/10 text-[#5F7A61]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: MEJA & ZONA ==================== */}
      {activeTab === 'tables' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#2D312E]">Manajemen Meja & Zona</h2>
              <p className="text-xs text-[#2D312E]/65">
                Atur kapasitas, tarif per jam, dan status ketersediaan meja (`zones_tables`).
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateTable}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold bg-[#5F7A61] hover:bg-[#4e6750] text-white shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Meja</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tables.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-3xl border border-[#5F7A61]/15 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7A61]">
                        {t.zone_category}
                      </span>
                      <h3 className="font-bold text-base text-[#2D312E]">{t.table_name}</h3>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getTableStatusBadge(
                        t.status
                      )}`}
                    >
                      {t.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#2D312E]/70 line-clamp-2">{t.description}</p>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="bg-[#FDFBF7] rounded-xl p-2.5 border border-[#5F7A61]/10">
                      <span className="text-[#2D312E]/60 block">Kapasitas</span>
                      <span className="font-bold text-[#2D312E]">{t.capacity} Orang</span>
                    </div>
                    <div className="bg-[#FDFBF7] rounded-xl p-2.5 border border-[#5F7A61]/10">
                      <span className="text-[#2D312E]/60 block">Tarif / Jam</span>
                      <span className="font-bold text-[#2D312E]">{formatRupiah(t.hourly_rate)}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#5F7A61]/10 flex items-center justify-between gap-2">
                  <select
                    value={t.status}
                    onChange={(e) => handleQuickTableStatus(t.id, e.target.value as TableStatus)}
                    aria-label={`Ubah status ${t.table_name}`}
                    className="text-xs font-semibold px-3 py-2 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7] text-[#2D312E] focus:outline-none focus:ring-2 focus:ring-[#5F7A61]"
                  >
                    {TABLE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditTable(t)}
                      className="p-2 rounded-xl border border-[#5F7A61]/20 text-[#2D312E]/80 hover:bg-[#5F7A61]/10 transition-colors cursor-pointer"
                      title="Edit Meja"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTable(t)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Hapus Meja"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ==================== TAB 2: MENU F&B ==================== */}
      {activeTab === 'menu' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#2D312E]">Manajemen Menu F&B</h2>
              <p className="text-xs text-[#2D312E]/65">
                Tambah menu baru, ubah harga/kategori, dan atur status Tersedia atau Habis (`menu_items`).
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateMenu}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold bg-[#5F7A61] hover:bg-[#4e6750] text-white shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Menu</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-[#5F7A61]/15 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FDFBF7] border-b border-[#5F7A61]/15 text-xs uppercase text-[#2D312E]/65">
                    <th className="py-3.5 px-4 font-semibold">Menu</th>
                    <th className="py-3.5 px-4 font-semibold">Kategori</th>
                    <th className="py-3.5 px-4 font-semibold">Harga</th>
                    <th className="py-3.5 px-4 font-semibold">Ketersediaan</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5F7A61]/10">
                  {menuItems.map((m) => (
                    <tr key={m.id} className="hover:bg-[#FDFBF7]/70">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#2D312E]">{m.name}</div>
                        <div className="text-xs text-[#2D312E]/60 line-clamp-1 max-w-md">
                          {m.description}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#5F7A61]">
                        {m.category}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#2D312E]">
                        {formatRupiahNumber(m.price)}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleMenuAvailability(m)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            m.is_available
                              ? 'bg-[#5F7A61]/15 text-[#5F7A61] border-[#5F7A61]/30 hover:bg-[#5F7A61]/25'
                              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                          }`}
                        >
                          {m.is_available ? '● Tersedia' : '○ Habis'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditMenu(m)}
                            className="p-2 rounded-xl border border-[#5F7A61]/20 text-[#2D312E]/80 hover:bg-[#5F7A61]/10 transition-colors cursor-pointer"
                            title="Edit Menu"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMenu(m)}
                            className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Hapus Menu"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {menuItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-sm text-[#2D312E]/60">
                        Belum ada data menu.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ==================== TAB 3: RESERVASI & PESANAN ==================== */}
      {activeTab === 'bookings' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#2D312E]">Reservasi & Pesanan</h2>
              <p className="text-xs text-[#2D312E]/65">
                Pantau booking masuk, filter tanggal/status, dan ubah progres reservasi (`bookings_orders`).
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateBooking}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold bg-[#5F7A61] hover:bg-[#4e6750] text-white shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Reservasi</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="bg-white rounded-3xl border border-[#5F7A61]/15 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-[#2D312E]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Cari kode booking, nama orang tua, anak, atau WA..."
                className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-[#5F7A61]/20 bg-[#FDFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#5F7A61]"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={bookingDateFilter}
                onChange={(e) => setBookingDateFilter(e.target.value)}
                aria-label="Filter tanggal kunjungan"
                className="w-full px-3 py-2.5 rounded-2xl border border-[#5F7A61]/20 bg-[#FDFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#5F7A61]"
              />
              {bookingDateFilter && (
                <button
                  type="button"
                  onClick={() => setBookingDateFilter('')}
                  className="p-2.5 rounded-xl border border-[#5F7A61]/20 text-xs hover:bg-[#5F7A61]/10 cursor-pointer"
                  title="Reset tanggal"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={bookingStatusFilter}
              onChange={(e) => setBookingStatusFilter(e.target.value)}
              aria-label="Filter status booking"
              className="w-full px-3 py-2.5 rounded-2xl border border-[#5F7A61]/20 bg-[#FDFBF7] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#5F7A61]"
            >
              <option value="ALL">Semua Status</option>
              {BOOKING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Bookings List */}
          <div className="space-y-3">
            {filteredBookings.map((b) => {
              const nextStatus = getNextBookingStatus(b.booking_status);
              return (
                <div
                  key={b.id}
                  className="bg-white rounded-3xl border border-[#5F7A61]/15 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-xl bg-[#2D312E] text-[#FDFBF7] text-xs font-bold tracking-wide">
                        {b.booking_code}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getBookingStatusBadge(
                          b.booking_status
                        )}`}
                      >
                        {b.booking_status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTogglePaymentStatus(b)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                          b.payment_status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                        title="Klik untuk ubah status pembayaran"
                      >
                        {b.payment_status === 'Paid' ? 'Lunas (Paid)' : 'Belum Bayar (Unpaid)'}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <h3 className="font-bold text-base text-[#2D312E]">
                        {b.parent_name}{' '}
                        <span className="text-xs font-normal text-[#2D312E]/70">
                          (Anak: {b.child_name}
                          {b.child_age ? `, ${b.child_age}` : ''})
                        </span>
                      </h3>
                      <span className="text-xs text-[#2D312E]/70">WA: {b.whatsapp}</span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#2D312E]/75">
                      <span>
                        📅 {b.visit_date} • {b.time_slot} ({b.duration_hours} jam)
                      </span>
                      <span>
                        🪑 {b.table_name} ({b.zone_category})
                      </span>
                      <span>👥 {b.guest_count} Tamu</span>
                      <span className="font-bold text-[#2D312E]">
                        Total: {formatRupiahNumber(b.total_amount)}
                      </span>
                    </div>

                    {b.ordered_items && b.ordered_items.length > 0 && (
                      <div className="text-xs text-[#2D312E]/70 bg-[#FDFBF7] px-3 py-2 rounded-xl border border-[#5F7A61]/10">
                        <span className="font-semibold">Pesanan F&B: </span>
                        {b.ordered_items.map((item) => `${item.name} ×${item.qty}`).join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Status Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#5F7A61]/10">
                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatusChange(b.id, nextStatus)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#5F7A61] hover:bg-[#4e6750] text-white transition-colors cursor-pointer"
                      >
                        <span>{nextStatus}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <select
                      value={b.booking_status}
                      onChange={(e) =>
                        handleBookingStatusChange(b.id, e.target.value as BookingStatus)
                      }
                      aria-label={`Ubah status booking ${b.booking_code}`}
                      className="text-xs font-semibold px-3 py-2 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7] text-[#2D312E] focus:outline-none focus:ring-2 focus:ring-[#5F7A61]"
                    >
                      {BOOKING_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDeleteBooking(b)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Hapus Reservasi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredBookings.length === 0 && (
              <div className="bg-white rounded-3xl border border-[#5F7A61]/15 p-10 text-center text-sm text-[#2D312E]/60">
                Tidak ada reservasi yang cocok dengan filter saat ini.
              </div>
            )}
          </div>
        </section>
      )}

      {/* ==================== TAB 4: BUKU & BOARD GAME ==================== */}
      {activeTab === 'library' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#2D312E]">Koleksi Buku & Board Game</h2>
              <p className="text-xs text-[#2D312E]/65">
                Tambah koleksi baru dan perbarui status peminjaman Available / In Use (`play_library`).
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateLibrary}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold bg-[#5F7A61] hover:bg-[#4e6750] text-white shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Koleksi</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {libraryItems.map((item) => {
              const isAvailable = item.status === 'Available';
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-[#5F7A61]/15 p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-[#E6B325]/20 text-[#2D312E]">
                        {item.item_type} • {item.age_range}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleLibraryStatus(item)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                          isAvailable
                            ? 'bg-[#5F7A61]/15 text-[#5F7A61] border-[#5F7A61]/30 hover:bg-[#5F7A61]/25'
                            : 'bg-[#D97757]/15 text-[#D97757] border-[#D97757]/30 hover:bg-[#D97757]/25'
                        }`}
                      >
                        {item.status}
                      </button>
                    </div>

                    <div>
                      <h3 className="font-bold text-base text-[#2D312E]">{item.title}</h3>
                      <p className="text-xs text-[#2D312E]/65">
                        {item.author_or_brand} • {item.location_shelf}
                      </p>
                    </div>

                    <p className="text-xs text-[#2D312E]/70 line-clamp-2">{item.description}</p>
                  </div>

                  <div className="pt-3 border-t border-[#5F7A61]/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleLibraryStatus(item)}
                      className="text-xs font-semibold text-[#5F7A61] hover:underline cursor-pointer"
                    >
                      Ubah ke {isAvailable ? 'In Use' : 'Available'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditLibrary(item)}
                        className="p-2 rounded-xl border border-[#5F7A61]/20 text-[#2D312E]/80 hover:bg-[#5F7A61]/10 transition-colors cursor-pointer"
                        title="Edit Koleksi"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLibrary(item)}
                        className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Hapus Koleksi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== MODAL: TABLE FORM ==================== */}
      {tableModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2D312E]">
                {editingTable ? 'Edit Meja & Zona' : 'Tambah Meja Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setTableModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTable} className="space-y-3.5 text-sm">
              <div>
                <label className="block font-semibold mb-1">Nama Meja / Sudut</label>
                <input
                  type="text"
                  required
                  value={tableForm.table_name}
                  onChange={(e) => setTableForm({ ...tableForm, table_name: e.target.value })}
                  placeholder="Contoh: Sudut Baca Bintang"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Zona</label>
                  <select
                    value={tableForm.zone_category}
                    onChange={(e) =>
                      setTableForm({ ...tableForm, zone_category: e.target.value as ZoneCategory })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    {ZONE_CATEGORIES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Status</label>
                  <select
                    value={tableForm.status}
                    onChange={(e) =>
                      setTableForm({ ...tableForm, status: e.target.value as TableStatus })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    {TABLE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Kapasitas (Orang)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={tableForm.capacity}
                    onChange={(e) =>
                      setTableForm({ ...tableForm, capacity: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Tarif per Jam (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    required
                    value={tableForm.hourly_rate}
                    onChange={(e) =>
                      setTableForm({ ...tableForm, hourly_rate: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Fasilitas (pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={tableForm.amenitiesText}
                  onChange={(e) => setTableForm({ ...tableForm, amenitiesText: e.target.value })}
                  placeholder="Beanbag, Lampu Baca, Stopkontak"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={tableForm.description}
                  onChange={(e) => setTableForm({ ...tableForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTableModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#5F7A61]/25 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5F7A61] text-white font-semibold hover:bg-[#4e6750] cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: MENU FORM ==================== */}
      {menuModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2D312E]">
                {editingMenu ? 'Edit Menu F&B' : 'Tambah Menu Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setMenuModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMenu} className="space-y-3.5 text-sm">
              <div>
                <label className="block font-semibold mb-1">Nama Menu</label>
                <input
                  type="text"
                  required
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  placeholder="Contoh: Roti Panggang Cokelat Pisang"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Kategori</label>
                  <select
                    value={menuForm.category}
                    onChange={(e) =>
                      setMenuForm({ ...menuForm, category: e.target.value as MenuCategory })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    {MENU_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    required
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Alergen (Opsional)</label>
                <input
                  type="text"
                  value={menuForm.allergens}
                  onChange={(e) => setMenuForm({ ...menuForm, allergens: e.target.value })}
                  placeholder="Contoh: Susu, Gandum"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={menuForm.is_available}
                    onChange={(e) => setMenuForm({ ...menuForm, is_available: e.target.checked })}
                    className="w-4 h-4 accent-[#5F7A61]"
                  />
                  <span>Tersedia untuk dipesan</span>
                </label>

                <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={menuForm.is_favorite}
                    onChange={(e) => setMenuForm({ ...menuForm, is_favorite: e.target.checked })}
                    className="w-4 h-4 accent-[#D97757]"
                  />
                  <span>Menu Favorit</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMenuModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#5F7A61]/25 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5F7A61] text-white font-semibold hover:bg-[#4e6750] cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: BOOKING FORM ==================== */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2D312E]">Tambah Reservasi Manual</h3>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Nama Orang Tua</label>
                  <input
                    type="text"
                    required
                    value={bookingForm.parent_name}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, parent_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">No. WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={bookingForm.whatsapp}
                    onChange={(e) => setBookingForm({ ...bookingForm, whatsapp: e.target.value })}
                    placeholder="0812..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Nama Anak</label>
                  <input
                    type="text"
                    value={bookingForm.child_name}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, child_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Pilih Meja</label>
                  <select
                    value={bookingForm.table_id}
                    onChange={(e) => setBookingForm({ ...bookingForm, table_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.table_name} ({formatRupiah(t.hourly_rate)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={bookingForm.visit_date}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, visit_date: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Jam</label>
                  <input
                    type="text"
                    value={bookingForm.time_slot}
                    onChange={(e) => setBookingForm({ ...bookingForm, time_slot: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Durasi (Jam)</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={bookingForm.duration_hours}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, duration_hours: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Status Awal</label>
                  <select
                    value={bookingForm.booking_status}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        booking_status: e.target.value as BookingStatus,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    {BOOKING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Pembayaran</label>
                  <select
                    value={bookingForm.payment_status}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        payment_status: e.target.value as PaymentStatus,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    <option value="Unpaid">Unpaid</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#5F7A61]/25 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5F7A61] text-white font-semibold hover:bg-[#4e6750] cursor-pointer"
                >
                  Buat Reservasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: LIBRARY FORM ==================== */}
      {libraryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2D312E]">
                {editingLibrary ? 'Edit Koleksi Buku / Game' : 'Tambah Koleksi Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setLibraryModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLibrary} className="space-y-3.5 text-sm">
              <div>
                <label className="block font-semibold mb-1">Judul Buku / Nama Board Game</label>
                <input
                  type="text"
                  required
                  value={libraryForm.title}
                  onChange={(e) => setLibraryForm({ ...libraryForm, title: e.target.value })}
                  placeholder="Contoh: Petualangan Huruf Hijaiyah"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Jenis</label>
                  <select
                    value={libraryForm.item_type}
                    onChange={(e) =>
                      setLibraryForm({
                        ...libraryForm,
                        item_type: e.target.value as LibraryItemType,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    {LIBRARY_TYPES.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Status</label>
                  <select
                    value={libraryForm.status}
                    onChange={(e) =>
                      setLibraryForm({ ...libraryForm, status: e.target.value as LibraryStatus })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  >
                    {LIBRARY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Penulis / Brand</label>
                  <input
                    type="text"
                    value={libraryForm.author_or_brand}
                    onChange={(e) =>
                      setLibraryForm({ ...libraryForm, author_or_brand: e.target.value })
                    }
                    placeholder="Contoh: Pustaka Qalam"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Rentang Usia</label>
                  <input
                    type="text"
                    value={libraryForm.age_range}
                    onChange={(e) => setLibraryForm({ ...libraryForm, age_range: e.target.value })}
                    placeholder="3-6 Tahun"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Lokasi Rak / Lemari</label>
                <input
                  type="text"
                  value={libraryForm.location_shelf}
                  onChange={(e) =>
                    setLibraryForm({ ...libraryForm, location_shelf: e.target.value })
                  }
                  placeholder="Contoh: Rak A3 - Dongeng Anak"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={libraryForm.description}
                  onChange={(e) => setLibraryForm({ ...libraryForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#5F7A61]/25 bg-[#FDFBF7]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLibraryModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#5F7A61]/25 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#5F7A61] text-white font-semibold hover:bg-[#4e6750] cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
