import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Coffee,
  Gamepad2,
  Sparkles,
  ArrowRight,
  Users,
  CheckCircle2,
  Star,
  CalendarPlus,
  Ticket,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {
  cafeService,
  type ZoneTable,
  type MenuItem,
  type PlayLibraryItem,
  formatRupiah,
  formatRupiahNumber,
} from '../services/cafeService';

export const Home: React.FC = () => {
  const [zones, setZones] = useState<ZoneTable[]>([]);
  const [favoriteMenus, setFavoriteMenus] = useState<MenuItem[]>([]);
  const [libraryItems, setLibraryItems] = useState<PlayLibraryItem[]>([]);
  const [selectedZoneTab, setSelectedZoneTab] = useState<string>('Semua Zona');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadHomeData() {
      setLoading(true);
      const [zData, mData, lData] = await Promise.all([
        cafeService.getZonesTables(),
        cafeService.getMenuItems(),
        cafeService.getPlayLibrary(),
      ]);
      if (mounted) {
        setZones(zData);
        const favs = mData.filter((m) => m.is_favorite);
        setFavoriteMenus(favs.length >= 4 ? favs.slice(0, 4) : mData.slice(0, 4));
        setLibraryItems(lData.slice(0, 6));
        setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      mounted = false;
    };
  }, []);

  const zoneHighlights = [
    {
      name: 'Reading Nook',
      badge: 'Rp15.000 / jam',
      icon: BookOpen,
      accentBg: 'bg-[#5F7A61]/10',
      accentText: 'text-[#5F7A61]',
      description:
        'Sudut baca tenang dengan beanbag empuk, pencahayaan hangat, dan akses ratusan buku cerita bergambar anak.',
    },
    {
      name: 'Play & Game Zone',
      badge: 'Rp20.000 / jam',
      icon: Gamepad2,
      accentBg: 'bg-[#E6B325]/20',
      accentText: 'text-[#2D312E]',
      description:
        'Area eksplorasi motorik halus, mainan kayu Montessori, serta meja bundar untuk bermain board game bersama keluarga.',
    },
    {
      name: 'Family Café Area',
      badge: 'Rp0 (Gratis Meja)',
      icon: Coffee,
      accentBg: 'bg-[#D97757]/15',
      accentText: 'text-[#D97757]',
      description:
        'Meja makan dan sofa keluarga yang menghadap langsung ke area bermain anak, nyaman untuk bekerja atau bersantai.',
    },
  ];

  const filteredTables =
    selectedZoneTab === 'Semua Zona'
      ? zones
      : zones.filter((z) => z.zone_category === selectedZoneTab);

  return (
    <div className="space-y-16 pb-8">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-6 pb-12 md:py-16 bg-gradient-to-b from-[#5F7A61]/10 via-[#FDFBF7] to-[#FDFBF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E6B325]/25 text-[#2D312E] text-xs sm:text-sm font-semibold">
                <Sparkles className="w-4 h-4 text-[#D97757]" />
                <span>Little Steps, Big Learning — Sip, Read, and Play</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#2D312E] leading-tight tracking-tight">
                Kafe Baca & Bermain Hangat untuk{' '}
                <span className="text-[#5F7A61] underline decoration-[#E6B325] decoration-4 underline-offset-4">
                  Si Kecil
                </span>{' '}
                dan Keluarga
              </h1>

              <p className="text-base sm:text-lg text-[#2D312E]/80 leading-relaxed max-w-2xl">
                Selamat datang di <strong>Little Qalam Reading & Play Café</strong>. Tempat di mana
                anak-anak jatuh cinta pada buku cerita dan permainan edukatif, sementara Ayah &
                Bunda menikmati kopi hangat dan hidangan sehat ramah anak.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Link
                  to="/booking"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[#D97757] hover:bg-[#c46546] text-white font-bold text-base shadow-md transition-all"
                >
                  <CalendarPlus className="w-5 h-5" />
                  <span>Booking Sudut Baca & Meja</span>
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white hover:bg-[#5F7A61]/10 text-[#2D312E] border border-[#5F7A61]/25 font-semibold text-base transition-all"
                >
                  <span>Jelajahi Menu & Buku</span>
                  <ArrowRight className="w-4 h-4 text-[#5F7A61]" />
                </Link>
                <Link
                  to="/my-booking"
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-[#5F7A61]/10 hover:bg-[#5F7A61]/20 text-[#5F7A61] font-semibold text-sm transition-all"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Cek E-Ticket</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 grid grid-cols-3 gap-3 sm:gap-6 border-t border-[#5F7A61]/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#5F7A61]/15 text-[#5F7A61] flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#2D312E]">300+ Koleksi</p>
                    <p className="text-xs text-[#2D312E]/65">Buku & Board Game</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#E6B325]/25 text-[#2D312E] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#D97757]" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#2D312E]">100% Tanpa MSG</p>
                    <p className="text-xs text-[#2D312E]/65">Menu Sehat Anak</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#D97757]/15 text-[#D97757] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#2D312E]">Sesi Terjadwal</p>
                    <p className="text-xs text-[#2D312E]/65">Nyaman & Tidak Penuh</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl bg-white p-4 shadow-xl border border-[#5F7A61]/15">
                <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80"
                    alt="Suasana membaca anak di Little Qalam"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2D312E]/80 via-transparent to-transparent flex flex-col justify-end p-5 text-white">
                    <span className="inline-block w-fit px-3 py-1 rounded-full text-xs font-semibold bg-[#E6B325] text-[#2D312E] mb-2">
                      Suasana Ramah Anak
                    </span>
                    <p className="font-bold text-lg">
                      Sudut Baca Awan & Area Bermain Montessori
                    </p>
                    <p className="text-xs text-white/85">
                      Disanitasi setiap pergantian sesi untuk keamanan si kecil.
                    </p>
                  </div>
                </div>

                {/* Quick Info Strip */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/15">
                    <p className="text-xs text-[#2D312E]/60">Mulai dari</p>
                    <p className="text-sm font-bold text-[#5F7A61]">
                      Rp0 – Rp20.000 <span className="font-normal text-xs">/jam</span>
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/15">
                    <p className="text-xs text-[#2D312E]/60">Kode Demo E-Ticket</p>
                    <p className="text-sm font-bold text-[#D97757]">LQ-202501</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SHOWCASE 3 ZONA RUANGAN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5F7A61]">
              3 Zona Pengalaman Berbeda
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D312E] mt-1">
              Pilih Zona Ruangan & Meja Favorit Keluarga
            </h2>
          </div>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D97757] hover:underline"
          >
            <span>Pesan Meja Sekarang</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3 Zone Category Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {zoneHighlights.map((z) => {
            const Icon = z.icon;
            const isSelected = selectedZoneTab === z.name;
            return (
              <div
                key={z.name}
                onClick={() =>
                  setSelectedZoneTab(isSelected ? 'Semua Zona' : z.name)
                }
                className={`cursor-pointer rounded-2xl p-6 transition-all border ${
                  isSelected
                    ? 'bg-white border-[#5F7A61] ring-2 ring-[#5F7A61]/30 shadow-md'
                    : 'bg-white border-[#5F7A61]/15 hover:border-[#5F7A61]/40 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl ${z.accentBg} ${z.accentText} flex items-center justify-center`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FDFBF7] border border-[#5F7A61]/20 text-[#2D312E]">
                    {z.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#2D312E]">{z.name}</h3>
                <p className="text-sm text-[#2D312E]/75 mt-2 leading-relaxed">
                  {z.description}
                </p>
                <div className="mt-4 pt-3 border-t border-[#5F7A61]/10 flex items-center justify-between text-xs font-semibold text-[#5F7A61]">
                  <span>
                    {zones.filter((item) => item.zone_category === z.name).length} Pilihan
                    Meja
                  </span>
                  <span>{isSelected ? 'Menampilkan Zona Ini ✓' : 'Klik untuk Filter →'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter Pills for Tables */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          {['Semua Zona', 'Reading Nook', 'Play & Game Zone', 'Family Café Area'].map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedZoneTab(tab)}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all ${
                  selectedZoneTab === tab
                    ? 'bg-[#5F7A61] text-white shadow-sm'
                    : 'bg-white text-[#2D312E]/80 border border-[#5F7A61]/20 hover:bg-[#5F7A61]/10'
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>

        {/* 6 Meja/Zona Cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-2xl bg-white/60 animate-pulse border border-[#5F7A61]/10"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTables.map((table) => (
              <div
                key={table.id}
                className="rounded-2xl bg-white border border-[#5F7A61]/15 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={table.image_url}
                    alt={table.table_name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#2D312E]/85 text-[#FDFBF7] backdrop-blur-sm">
                      {table.zone_category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        table.status === 'Available'
                          ? 'bg-[#5F7A61] text-white'
                          : 'bg-[#E6B325] text-[#2D312E]'
                      }`}
                    >
                      {table.status === 'Available' ? 'Tersedia' : table.status}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-lg text-[#2D312E]">
                        {table.table_name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D312E]/70 bg-[#FDFBF7] px-2.5 py-1 rounded-xl border border-[#5F7A61]/15 shrink-0">
                        <Users className="w-3.5 h-3.5 text-[#5F7A61]" />
                        Maks {table.capacity}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#2D312E]/75 mt-2 line-clamp-2">
                      {table.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {table.amenities?.map((am, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[11px] bg-[#5F7A61]/10 text-[#5F7A61] font-medium"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {am}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#5F7A61]/10 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-[#2D312E]/60">Tarif Zona</p>
                      <p className="font-bold text-sm text-[#D97757]">
                        {formatRupiah(table.hourly_rate)}
                        {table.hourly_rate > 0 && (
                          <span className="text-xs font-normal text-[#2D312E]/60">
                            {' '}
                            / jam
                          </span>
                        )}
                      </p>
                    </div>
                    <Link
                      to={`/booking?table=${table.id}`}
                      className="px-4 py-2 rounded-2xl bg-[#5F7A61] hover:bg-[#4e6650] text-white text-xs font-semibold transition-colors"
                    >
                      Pilih Meja
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PREVIEW MENU FAVORIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97757]">
              Sajian Hangat & Sehat
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D312E] mt-1">
              Menu Favorit Si Kecil & Orang Tua
            </h2>
          </div>
          <Link
            to="/explore?tab=menu"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#5F7A61]/25 text-sm font-semibold text-[#2D312E] hover:bg-[#5F7A61]/10 transition-colors w-fit"
          >
            <span>Lihat Semua 8 Menu Kafe</span>
            <ArrowRight className="w-4 h-4 text-[#D97757]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favoriteMenus.map((menu) => (
            <div
              key={menu.id}
              className="rounded-2xl bg-white border border-[#5F7A61]/15 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={menu.image_url}
                  alt={menu.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FDFBF7]/95 text-[#2D312E] shadow-sm">
                  {menu.category}
                </span>
                {menu.is_favorite && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6B325] text-[#2D312E]">
                    <Star className="w-3 h-3 fill-[#2D312E]" /> Favorit
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-bold text-base text-[#2D312E]">{menu.name}</h3>
                  <p className="text-xs text-[#2D312E]/75 mt-1 line-clamp-2">
                    {menu.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#5F7A61]/10 flex items-center justify-between">
                  <span className="font-extrabold text-base text-[#5F7A61]">
                    {formatRupiahNumber(menu.price)}
                  </span>
                  <span className="text-[11px] px-2.5 py-1 rounded-xl bg-[#5F7A61]/10 text-[#5F7A61] font-semibold">
                    {menu.is_available ? 'Tersedia' : 'Habis'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PREVIEW KOLEKSI BUKU & BOARD GAME */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl bg-[#5F7A61]/10 border border-[#5F7A61]/20 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#5F7A61]">
                Pustaka & EduGames Pilihan
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#2D312E] mt-1">
                Koleksi Buku Cerita & Board Game Anak
              </h2>
              <p className="text-sm text-[#2D312E]/75 mt-1">
                Bebas dibaca dan dimainkan selama sesi kunjungan berlangsung.
              </p>
            </div>
            <Link
              to="/explore?tab=library"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#5F7A61] text-white text-sm font-semibold hover:bg-[#4d644f] transition-colors w-fit"
            >
              <span>Jelajahi Katalog Pustaka</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {libraryItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white p-4 border border-[#5F7A61]/15 shadow-sm flex gap-4 items-start"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-20 h-24 rounded-xl object-cover shrink-0"
                />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.item_type === 'Book'
                          ? 'bg-[#5F7A61]/15 text-[#5F7A61]'
                          : 'bg-[#E6B325]/30 text-[#2D312E]'
                      }`}
                    >
                      {item.item_type === 'Book' ? 'Buku Cerita' : 'Board Game'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#D97757]/15 text-[#D97757]">
                      Usia {item.age_range}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#2D312E] truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#2D312E]/70 line-clamp-2">
                    {item.description}
                  </p>
                  <p className="text-[11px] font-medium text-[#5F7A61]">
                    📍 {item.location_shelf}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
