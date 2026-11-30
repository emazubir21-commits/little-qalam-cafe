import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Coffee,
  BookOpen,
  Search,
  Sparkles,
  CheckCircle2,
  XCircle,
  Gamepad2,
  Tag,
  CalendarPlus,
  Ticket,
  MapPin,
} from 'lucide-react';
import {
  cafeService,
  type MenuItem,
  type PlayLibraryItem,
  formatRupiahNumber,
} from '../services/cafeService';

export const Explore: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'library' ? 'library' : 'menu';

  const [activeTab, setActiveTab] = useState<'menu' | 'library'>(initialTab);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [libraryItems, setLibraryItems] = useState<PlayLibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters for Menu Tab
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedMenuCategory, setSelectedMenuCategory] = useState<string>('Semua Kategori');
  const [onlyAvailableMenu, setOnlyAvailableMenu] = useState<boolean>(false);

  // Filters for Library Tab
  const [libSearch, setLibSearch] = useState('');
  const [selectedItemType, setSelectedItemType] = useState<string>('Semua Koleksi');
  const [selectedAgeRange, setSelectedAgeRange] = useState<string>('Semua Usia');
  const [selectedLibStatus, setSelectedLibStatus] = useState<string>('Semua Status');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'library' || tabParam === 'menu') {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    async function fetchExploreData() {
      setLoading(true);
      const [mData, lData] = await Promise.all([
        cafeService.getMenuItems(),
        cafeService.getPlayLibrary(),
      ]);
      if (mounted) {
        setMenuItems(mData);
        setLibraryItems(lData);
        setLoading(false);
      }
    }
    fetchExploreData();
    return () => {
      mounted = false;
    };
  }, []);

  const handleTabSwitch = (tab: 'menu' | 'library') => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const menuCategories = [
    'Semua Kategori',
    'Kids Meal',
    "Parent's Coffee & Tea",
    'Healthy Snacks',
    'Play & Dine Bundles',
  ];

  const ageRanges = ['Semua Usia', '3-5 Tahun', '3-6 Tahun', '4-7 Tahun'];

  const filteredMenus = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
      item.description.toLowerCase().includes(menuSearch.toLowerCase());
    const matchesCategory =
      selectedMenuCategory === 'Semua Kategori' || item.category === selectedMenuCategory;
    const matchesAvailability = !onlyAvailableMenu || item.is_available;
    return matchesSearch && matchesCategory && matchesAvailability;
  });

  const filteredLibrary = libraryItems.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(libSearch.toLowerCase()) ||
      item.description.toLowerCase().includes(libSearch.toLowerCase()) ||
      item.author_or_brand.toLowerCase().includes(libSearch.toLowerCase());
    const matchesType =
      selectedItemType === 'Semua Koleksi' ||
      (selectedItemType === 'Buku Cerita' && item.item_type === 'Book') ||
      (selectedItemType === 'Board Game' && item.item_type === 'Board Game');
    const matchesAge =
      selectedAgeRange === 'Semua Usia' || item.age_range === selectedAgeRange;
    const matchesStatus =
      selectedLibStatus === 'Semua Status' ||
      (selectedLibStatus === 'Tersedia di Rak' && item.status === 'Available') ||
      (selectedLibStatus === 'Sedang Dipinjam' && item.status !== 'Available');
    return matchesSearch && matchesType && matchesAge && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5F7A61] to-[#4b634d] text-[#FDFBF7] p-6 sm:p-10 shadow-md">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6B325] text-[#2D312E] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Katalog Little Qalam Café</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Jelajahi Menu Kafe Sehat & Koleksi Pustaka Anak
          </h1>
          <p className="text-sm sm:text-base text-[#FDFBF7]/85 leading-relaxed">
            Temukan sajian bergizi tanpa MSG untuk si kecil, kopi gula aren hangat untuk Ayah &
            Bunda, serta katalog buku cerita dan permainan papan edukatif berdasarkan rentang usia.
          </p>
        </div>

        {/* Two Main Tabs */}
        <div className="mt-6 inline-flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#2D312E]/30 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => handleTabSwitch('menu')}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
              activeTab === 'menu'
                ? 'bg-[#FDFBF7] text-[#2D312E] shadow-sm'
                : 'text-[#FDFBF7]/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <Coffee className="w-4 h-4 text-[#D97757]" />
            <span>Menu Kafe & Paket ({menuItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('library')}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
              activeTab === 'library'
                ? 'bg-[#FDFBF7] text-[#2D312E] shadow-sm'
                : 'text-[#FDFBF7]/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#E6B325]" />
            <span>Koleksi Buku & Board Game ({libraryItems.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MENU KAFE & PAKET */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="rounded-2xl bg-white p-4 sm:p-5 border border-[#5F7A61]/15 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#2D312E]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Cari nasi bento, pancake, kopi gula aren, matcha..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm text-[#2D312E] focus:outline-none focus:border-[#5F7A61]"
                />
              </div>

              {/* Availability Toggle */}
              <label className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/20 text-xs sm:text-sm font-semibold text-[#2D312E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyAvailableMenu}
                  onChange={(e) => setOnlyAvailableMenu(e.target.checked)}
                  className="rounded accent-[#5F7A61] w-4 h-4"
                />
                <span>Hanya yang Tersedia</span>
              </label>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              {menuCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedMenuCategory(cat)}
                  className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all ${
                    selectedMenuCategory === cat
                      ? 'bg-[#D97757] text-white shadow-sm'
                      : 'bg-[#FDFBF7] text-[#2D312E]/80 border border-[#5F7A61]/20 hover:bg-[#5F7A61]/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-72 rounded-2xl bg-white/70 animate-pulse border border-[#5F7A61]/10"
                />
              ))}
            </div>
          ) : filteredMenus.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-[#5F7A61]/15 space-y-3">
              <p className="text-base font-bold text-[#2D312E]">
                Menu tidak ditemukan untuk filter tersebut.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMenuSearch('');
                  setSelectedMenuCategory('Semua Kategori');
                  setOnlyAvailableMenu(false);
                }}
                className="px-4 py-2 rounded-2xl bg-[#5F7A61] text-white text-xs font-semibold"
              >
                Reset Filter Menu
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredMenus.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#5F7A61]/15 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#2D312E]/85 text-[#FDFBF7] backdrop-blur-sm">
                        {item.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      {item.is_available ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#5F7A61] text-white">
                          <CheckCircle2 className="w-3 h-3" /> Tersedia
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-600 text-white">
                          <XCircle className="w-3 h-3" /> Habis
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-bold text-base text-[#2D312E] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#2D312E]/75 leading-relaxed">
                        {item.description}
                      </p>
                      {item.allergens && (
                        <p className="text-[11px] text-[#2D312E]/60 flex items-center gap-1 pt-1">
                          <Tag className="w-3 h-3 text-[#D97757]" />
                          <span>Info Alergen: {item.allergens}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#5F7A61]/10 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#2D312E]/50">
                          Harga
                        </p>
                        <p className="text-lg font-extrabold text-[#5F7A61]">
                          {formatRupiahNumber(item.price)}
                        </p>
                      </div>
                      <Link
                        to="/my-booking"
                        className="px-3.5 py-2 rounded-2xl bg-[#E6B325]/25 hover:bg-[#E6B325]/40 text-[#2D312E] text-xs font-bold transition-colors"
                      >
                        + Pesan ke Meja
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Callout Banner for Ordering */}
          <div className="rounded-2xl bg-[#E6B325]/20 border border-[#E6B325]/50 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-base text-[#2D312E]">
                Sudah punya Kode Booking aktif hari ini?
              </h4>
              <p className="text-xs sm:text-sm text-[#2D312E]/75">
                Anda dapat menambahkan pesanan makanan & minuman langsung ke E-Ticket Anda tanpa
                antre di kasir.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/my-booking"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#5F7A61] text-white text-xs sm:text-sm font-semibold hover:bg-[#4e6650]"
              >
                <Ticket className="w-4 h-4" />
                <span>Tambah Pesanan ke Tiket</span>
              </Link>
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#D97757] text-white text-xs sm:text-sm font-semibold hover:bg-[#c56748]"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>Booking Baru</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KOLEKSI BUKU & BOARD GAME */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="rounded-2xl bg-white p-4 sm:p-5 border border-[#5F7A61]/15 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative md:col-span-2">
                <Search className="w-4 h-4 text-[#2D312E]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={libSearch}
                  onChange={(e) => setLibSearch(e.target.value)}
                  placeholder="Cari judul buku, kisah nabi, ensiklopedia, ular tangga, balok kayu..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm text-[#2D312E] focus:outline-none focus:border-[#5F7A61]"
                />
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={selectedLibStatus}
                  onChange={(e) => setSelectedLibStatus(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm font-semibold text-[#2D312E] focus:outline-none focus:border-[#5F7A61]"
                >
                  <option value="Semua Status">Semua Status Ketersediaan</option>
                  <option value="Tersedia di Rak">Tersedia di Rak</option>
                  <option value="Sedang Dipinjam">Sedang Dipinjam / Digunakan</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              {/* Type Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#2D312E]/60 mr-1">Tipe:</span>
                {['Semua Koleksi', 'Buku Cerita', 'Board Game'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedItemType(type)}
                    className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all ${
                      selectedItemType === type
                        ? 'bg-[#5F7A61] text-white'
                        : 'bg-[#FDFBF7] text-[#2D312E]/80 border border-[#5F7A61]/20 hover:bg-[#5F7A61]/10'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              {/* Age Range Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#2D312E]/60 mr-1">Kategori Usia:</span>
                {ageRanges.map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setSelectedAgeRange(age)}
                    className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all ${
                      selectedAgeRange === age
                        ? 'bg-[#D97757] text-white'
                        : 'bg-[#FDFBF7] text-[#2D312E]/80 border border-[#5F7A61]/20 hover:bg-[#D97757]/10'
                    }`}
                  >
                    {age}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Library Grid */}
          {filteredLibrary.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-[#5F7A61]/15 space-y-3">
              <p className="text-base font-bold text-[#2D312E]">
                Tidak ada koleksi buku atau board game yang cocok dengan filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLibSearch('');
                  setSelectedItemType('Semua Koleksi');
                  setSelectedAgeRange('Semua Usia');
                  setSelectedLibStatus('Semua Status');
                }}
                className="px-4 py-2 rounded-2xl bg-[#5F7A61] text-white text-xs font-semibold"
              >
                Reset Filter Pustaka
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredLibrary.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#5F7A61]/15 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                          item.item_type === 'Book'
                            ? 'bg-[#5F7A61] text-white'
                            : 'bg-[#E6B325] text-[#2D312E]'
                        }`}
                      >
                        {item.item_type === 'Book' ? (
                          <>
                            <BookOpen className="w-3 h-3" /> Buku Cerita
                          </>
                        ) : (
                          <>
                            <Gamepad2 className="w-3 h-3" /> Board Game
                          </>
                        )}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FDFBF7]/95 text-[#D97757]">
                        {item.age_range}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          item.status === 'Available'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-amber-500 text-[#2D312E]'
                        }`}
                      >
                        {item.status === 'Available' ? 'Tersedia di Rak' : 'Sedang Dipinjam'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#5F7A61]">
                        {item.author_or_brand}
                      </p>
                      <h3 className="font-bold text-lg text-[#2D312E] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#2D312E]/75 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#5F7A61]/10 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#2D312E]/80">
                        <MapPin className="w-3.5 h-3.5 text-[#D97757]" />
                        {item.location_shelf}
                      </span>
                      <span className="text-[#5F7A61] font-bold">Gratis Baca di Tempat</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
