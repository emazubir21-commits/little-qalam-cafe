import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Ticket,
  Calendar,
  Clock,
  Users,
  MapPin,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  Phone,
  User,
  Utensils,
  ArrowRight,
} from 'lucide-react';
import {
  cafeService,
  type BookingOrder,
  type MenuItem,
  formatRupiahNumber,
} from '../services/cafeService';

export const MyBooking: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('code') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<BookingOrder[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<BookingOrder | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);

  // Add F&B Order State
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [addonCart, setAddonCart] = useState<Record<string, number>>({});
  const [submittingAddon, setSubmittingAddon] = useState(false);
  const [addonSuccessMsg, setAddonSuccessMsg] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('Semua');

  useEffect(() => {
    cafeService.getMenuItems().then((items) => {
      setMenuItems(items.filter((m) => m.is_available));
    });
  }, []);

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearch = async (customQuery?: string) => {
    const q = (customQuery !== undefined ? customQuery : query).trim();
    if (!q) return;

    setSearching(true);
    setAddonSuccessMsg('');
    const found = await cafeService.findBookingsByCodeOrPhone(q);
    setResults(found);
    setSelectedBooking(found.length > 0 ? found[0] : null);
    setHasSearched(true);
    setSearching(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  const updateCartQty = (menuId: string, delta: number) => {
    setAddonCart((prev) => {
      const current = prev[menuId] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[menuId];
        return copy;
      }
      return { ...prev, [menuId]: next };
    });
  };

  const addonEntryList = Object.entries(addonCart)
    .map(([menuId, qty]) => {
      const menuItem = menuItems.find((m) => m.id === menuId);
      return menuItem ? { menuItem, qty } : null;
    })
    .filter((x): x is { menuItem: MenuItem; qty: number } => x !== null && x.qty > 0);

  const addonSubtotal = addonEntryList.reduce(
    (sum, entry) => sum + entry.menuItem.price * entry.qty,
    0
  );

  const handleAddFnbToBooking = async () => {
    if (!selectedBooking || addonEntryList.length === 0) return;

    setSubmittingAddon(true);
    setAddonSuccessMsg('');
    const updated = await cafeService.addItemsToBooking(
      selectedBooking.id,
      addonEntryList
    );

    if (updated) {
      setSelectedBooking(updated);
      setResults((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setAddonCart({});
      setAddonSuccessMsg(
        'Pesanan F&B tambahan berhasil dimasukkan ke E-Ticket Anda! Barista & dapur kami segera menyiapkannya.'
      );
    }
    setSubmittingAddon(false);
  };

  const isBookingActive =
    selectedBooking &&
    (selectedBooking.booking_status === 'Confirmed' ||
      selectedBooking.booking_status === 'Checked-In');

  const filteredAddonMenus =
    activeCategoryFilter === 'Semua'
      ? menuItems
      : menuItems.filter((m) => m.category === activeCategoryFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Search Box Header */}
      <div className="rounded-2xl bg-white p-6 sm:p-8 border border-[#5F7A61]/20 shadow-sm space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5F7A61]/15 text-[#5F7A61] text-xs font-bold">
            <Ticket className="w-3.5 h-3.5" />
            <span>E-Ticket & Self-Order Meja</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D312E]">
            Cek Tiket Reservasi & Tambah Pesanan Kafe
          </h1>
          <p className="text-sm text-[#2D312E]/75">
            Masukkan <strong>Kode Booking</strong> (contoh: <code>LQ-202501</code>) atau{' '}
            <strong>Nomor WhatsApp</strong> (contoh: <code>081234567890</code>) untuk melihat
            E-Ticket dan memesan menu F&B tambahan ke meja Anda.
          </p>
        </div>

        <form
          onSubmit={handleFormSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-2xl"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#2D312E]/50 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik Kode Booking (LQ-202501) atau No. WhatsApp..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/30 text-sm font-medium text-[#2D312E] focus:outline-none focus:border-[#5F7A61]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-6 py-3.5 rounded-2xl bg-[#5F7A61] hover:bg-[#4e6650] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
          >
            {searching ? 'Mencari...' : 'Cari E-Ticket'}
          </button>
        </form>

        {/* Demo Quick Access Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[#2D312E]/60 font-medium">Coba Tiket Demo:</span>
          <button
            type="button"
            onClick={() => {
              setQuery('LQ-202501');
              handleSearch('LQ-202501');
            }}
            className="px-3 py-1.5 rounded-xl bg-[#E6B325]/25 hover:bg-[#E6B325]/40 text-[#2D312E] font-bold transition-colors cursor-pointer"
          >
            LQ-202501 (Bunda Nadia - Confirmed)
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery('LQ-202502');
              handleSearch('LQ-202502');
            }}
            className="px-3 py-1.5 rounded-xl bg-[#5F7A61]/15 hover:bg-[#5F7A61]/25 text-[#5F7A61] font-bold transition-colors cursor-pointer"
          >
            LQ-202502 (Ayah Reza - Checked-In)
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery('081234567890');
              handleSearch('081234567890');
            }}
            className="px-3 py-1.5 rounded-xl bg-[#D97757]/15 hover:bg-[#D97757]/25 text-[#D97757] font-bold transition-colors cursor-pointer"
          >
            WA: 081234567890
          </button>
        </div>
      </div>

      {/* Results Area */}
      {hasSearched && results.length === 0 && (
        <div className="rounded-2xl bg-white p-10 text-center border border-[#5F7A61]/15 space-y-4">
          <p className="text-lg font-bold text-[#2D312E]">
            Data Booking tidak ditemukan untuk &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-[#2D312E]/70 max-w-md mx-auto">
            Pastikan Kode Booking atau Nomor WhatsApp yang Anda masukkan sudah sesuai, atau buat
            reservasi kunjungan baru.
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#D97757] text-white text-sm font-bold"
          >
            <span>Buat Reservasi Baru</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {selectedBooking && (
        <div className="space-y-6">
          {/* Multiple booking selector if phone number returned >1 */}
          {results.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#2D312E]/70">
                Ditemukan {results.length} Tiket:
              </span>
              {results.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBooking(b);
                    setAddonSuccessMsg('');
                  }}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                    selectedBooking.id === b.id
                      ? 'bg-[#5F7A61] text-white'
                      : 'bg-white border border-[#5F7A61]/20 text-[#2D312E]'
                  }`}
                >
                  {b.booking_code} — {b.visit_date} ({b.table_name})
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: E-TICKET CARD */}
            <div className="lg:col-span-5 rounded-2xl bg-white border-2 border-[#5F7A61] overflow-hidden shadow-md">
              {/* Ticket Top Header */}
              <div className="bg-[#5F7A61] text-[#FDFBF7] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#E6B325] text-[#2D312E]">
                    E-TICKET LITTLE QALAM
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      selectedBooking.booking_status === 'Confirmed' ||
                      selectedBooking.booking_status === 'Checked-In'
                        ? 'bg-emerald-900/60 text-emerald-100'
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    ● {selectedBooking.booking_status}
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <p className="text-xs text-[#FDFBF7]/75">Kode Booking</p>
                    <p className="text-3xl font-black tracking-wider text-white">
                      {selectedBooking.booking_code}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#FDFBF7]/75">Status Bayar</p>
                    <span
                      className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                        selectedBooking.payment_status === 'Paid'
                          ? 'bg-[#E6B325] text-[#2D312E]'
                          : 'bg-[#D97757] text-white'
                      }`}
                    >
                      {selectedBooking.payment_status === 'Paid' ? 'LUNAS' : 'Bayar di Kasir'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ticket Body Details */}
              <div className="p-6 space-y-5">
                {/* Visitor Info */}
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-dashed border-[#5F7A61]/25">
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#2D312E]/60 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-[#5F7A61]" /> Orang Tua & Anak
                    </p>
                    <p className="font-bold text-sm text-[#2D312E]">
                      {selectedBooking.parent_name}
                    </p>
                    <p className="text-xs text-[#5F7A61] font-semibold">
                      Ananda: {selectedBooking.child_name}
                      {selectedBooking.child_age ? ` (${selectedBooking.child_age})` : ''}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#2D312E]/60 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#5F7A61]" /> WhatsApp
                    </p>
                    <p className="font-bold text-sm text-[#2D312E]">
                      {selectedBooking.whatsapp}
                    </p>
                    <p className="text-xs text-[#2D312E]/70 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {selectedBooking.guest_count} Tamu
                    </p>
                  </div>
                </div>

                {/* Schedule & Zone */}
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-dashed border-[#5F7A61]/25">
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#2D312E]/60 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#D97757]" /> Tanggal Kunjungan
                    </p>
                    <p className="font-bold text-sm text-[#2D312E]">
                      {selectedBooking.visit_date}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#2D312E]/60 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#D97757]" /> Sesi & Durasi
                    </p>
                    <p className="font-bold text-sm text-[#2D312E]">
                      {selectedBooking.time_slot} ({selectedBooking.duration_hours} Jam)
                    </p>
                  </div>
                </div>

                {/* Table Info */}
                <div className="p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/20 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-[11px] text-[#2D312E]/60 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#5F7A61]" /> Meja & Zona
                    </p>
                    <p className="font-bold text-base text-[#2D312E]">
                      {selectedBooking.table_name}
                    </p>
                    <p className="text-xs font-semibold text-[#5F7A61]">
                      {selectedBooking.zone_category}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#2D312E]/60">Biaya Meja</p>
                    <p className="font-bold text-sm text-[#2D312E]">
                      {formatRupiahNumber(selectedBooking.table_fee)}
                    </p>
                  </div>
                </div>

                {/* Ordered F&B List */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2D312E]/70 flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-[#D97757]" />
                      <span>Daftar Pesanan F&B ({selectedBooking.ordered_items?.length || 0})</span>
                    </p>
                  </div>

                  {(!selectedBooking.ordered_items ||
                    selectedBooking.ordered_items.length === 0) ? (
                    <p className="text-xs text-[#2D312E]/60 italic bg-[#FDFBF7] p-3 rounded-xl">
                      Belum ada pesanan makanan/minuman. Silakan tambah dari panel di samping.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {selectedBooking.ordered_items.map((item, idx) => (
                        <div
                          key={`${item.menu_id}-${idx}`}
                          className="flex items-center justify-between text-xs sm:text-sm p-2.5 rounded-xl bg-[#FDFBF7] border border-[#5F7A61]/10"
                        >
                          <div>
                            <p className="font-semibold text-[#2D312E]">{item.name}</p>
                            <p className="text-xs text-[#2D312E]/60">
                              {item.qty} x {formatRupiahNumber(item.price)}
                            </p>
                          </div>
                          <span className="font-bold text-[#5F7A61]">
                            {formatRupiahNumber(item.price * item.qty)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Total Breakdown */}
                <div className="pt-4 border-t-2 border-[#2D312E]/10 space-y-1.5 text-sm">
                  <div className="flex justify-between text-xs text-[#2D312E]/70">
                    <span>Subtotal Meja/Zona</span>
                    <span>{formatRupiahNumber(selectedBooking.table_fee)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#2D312E]/70">
                    <span>Subtotal Makanan & Minuman (F&B)</span>
                    <span>{formatRupiahNumber(selectedBooking.fnb_total)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 text-base font-extrabold text-[#2D312E]">
                    <span>Total Tagihan</span>
                    <span className="text-xl text-[#D97757]">
                      {formatRupiahNumber(selectedBooking.total_amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: ADD F&B TO ACTIVE BOOKING */}
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl bg-white p-6 border border-[#5F7A61]/20 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#5F7A61]/15">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D97757]">
                      Fitur Self-Order dari Meja
                    </span>
                    <h2 className="text-xl font-bold text-[#2D312E]">
                      Tambah Pesanan Makanan & Minuman ke Booking Ini
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#5F7A61]/15 text-[#5F7A61] w-fit">
                    Meja: {selectedBooking.table_name}
                  </span>
                </div>

                {addonSuccessMsg && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Pesanan Berhasil Ditambahkan!</p>
                      <p className="text-xs mt-0.5">{addonSuccessMsg}</p>
                    </div>
                  </div>
                )}

                {!isBookingActive ? (
                  <div className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/15 text-center space-y-2">
                    <p className="font-bold text-sm text-[#2D312E]">
                      Booking ini berstatus {selectedBooking.booking_status}
                    </p>
                    <p className="text-xs text-[#2D312E]/70">
                      Penambahan menu F&B hanya dapat dilakukan pada tiket yang masih aktif
                      (Confirmed atau Checked-In).
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap gap-2">
                      {[
                        'Semua',
                        'Kids Meal',
                        "Parent's Coffee & Tea",
                        'Healthy Snacks',
                        'Play & Dine Bundles',
                      ].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategoryFilter(cat)}
                          className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                            activeCategoryFilter === cat
                              ? 'bg-[#5F7A61] text-white'
                              : 'bg-[#FDFBF7] text-[#2D312E]/80 border border-[#5F7A61]/20 hover:bg-[#5F7A61]/10'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Menu Selection List */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[440px] overflow-y-auto pr-1">
                      {filteredAddonMenus.map((menu) => {
                        const qty = addonCart[menu.id] || 0;
                        return (
                          <div
                            key={menu.id}
                            className={`rounded-2xl p-3.5 border transition-all flex gap-3 items-center ${
                              qty > 0
                                ? 'bg-[#5F7A61]/5 border-[#5F7A61]'
                                : 'bg-[#FDFBF7] border-[#5F7A61]/15'
                            }`}
                          >
                            <img
                              src={menu.image_url}
                              alt={menu.name}
                              className="w-16 h-16 rounded-xl object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <span className="text-[10px] font-bold text-[#5F7A61] uppercase">
                                {menu.category}
                              </span>
                              <h4 className="font-bold text-sm text-[#2D312E] truncate">
                                {menu.name}
                              </h4>
                              <p className="text-xs font-extrabold text-[#D97757] mt-0.5">
                                {formatRupiahNumber(menu.price)}
                              </p>
                            </div>

                            {/* Counter */}
                            <div className="flex items-center gap-1.5">
                              {qty > 0 ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(menu.id, -1)}
                                    className="w-7 h-7 rounded-xl bg-white border border-[#5F7A61]/30 flex items-center justify-center text-[#2D312E] hover:bg-[#5F7A61]/10 cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-6 text-center font-bold text-sm text-[#2D312E]">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(menu.id, 1)}
                                    className="w-7 h-7 rounded-xl bg-[#5F7A61] text-white flex items-center justify-center hover:bg-[#4b634d] cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(menu.id, 1)}
                                  className="px-3 py-1.5 rounded-xl bg-white border border-[#5F7A61]/30 text-xs font-bold text-[#5F7A61] hover:bg-[#5F7A61] hover:text-white transition-colors cursor-pointer"
                                >
                                  + Pilih
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Checkout Addon Bar */}
                    <div className="pt-4 border-t border-[#5F7A61]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#2D312E]/70">
                          Tambahan Baru ({addonEntryList.reduce((s, i) => s + i.qty, 0)} item)
                        </p>
                        <p className="text-lg font-extrabold text-[#2D312E]">
                          + {formatRupiahNumber(addonSubtotal)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={addonEntryList.length === 0 || submittingAddon}
                        onClick={handleAddFnbToBooking}
                        className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                          addonEntryList.length > 0
                            ? 'bg-[#D97757] hover:bg-[#c36547] text-white shadow-sm cursor-pointer'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>
                          {submittingAddon
                            ? 'Menyimpan Pesanan...'
                            : 'Simpan & Kirim Pesanan ke Dapur'}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
