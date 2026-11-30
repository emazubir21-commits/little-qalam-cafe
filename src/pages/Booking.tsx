import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  Users,
  Clock,
  CheckCircle2,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  cafeService,
  type ZoneTable,
  type MenuItem,
  formatRupiah,
  formatRupiahNumber,
} from '../services/cafeService';

export const Booking: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedTableId = searchParams.get('table') || '';

  const [tables, setTables] = useState<ZoneTable[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);

  const [selectedTableId, setSelectedTableId] = useState<string>(preselectedTableId);
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('4 Tahun');
  const [whatsapp, setWhatsapp] = useState('');
  const [visitDate, setVisitDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [timeSlot, setTimeSlot] = useState('10:00 - 12:00');
  const [durationHours, setDurationHours] = useState(2);
  const [guestCount, setGuestCount] = useState(2);
  const [specialNotes, setSpecialNotes] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([cafeService.getZonesTables(), cafeService.getMenuItems()]).then(
      ([tData, mData]) => {
        setTables(tData);
        setMenus(mData.filter((m) => m.is_available));
        if (!selectedTableId && tData.length > 0) {
          setSelectedTableId(tData[0].id);
        }
      }
    );
  }, []);

  const selectedTable = tables.find((t) => t.id === selectedTableId) || tables[0];
  const tableFee = selectedTable ? selectedTable.hourly_rate * durationHours : 0;

  const updateCart = (menuId: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[menuId] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[menuId];
        return copy;
      }
      return { ...prev, [menuId]: next };
    });
  };

  const orderedItems = Object.entries(cart)
    .map(([menuId, qty]) => {
      const item = menus.find((m) => m.id === menuId);
      return item
        ? { menu_id: item.id, name: item.name, price: item.price, qty }
        : null;
    })
    .filter(
      (x): x is { menu_id: string; name: string; price: number; qty: number } =>
        x !== null && x.qty > 0
    );

  const fnbTotal = orderedItems.reduce((s, i) => s + i.price * i.qty, 0);
  const totalAmount = tableFee + fnbTotal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable || !parentName || !whatsapp) return;

    setSubmitting(true);
    const created = await cafeService.createBookingOrder({
      parent_name: parentName,
      child_name: childName || 'Ananda',
      child_age: childAge,
      whatsapp,
      visit_date: visitDate,
      time_slot: timeSlot,
      duration_hours: durationHours,
      guest_count: guestCount,
      table_id: selectedTable.id,
      table_name: selectedTable.table_name,
      zone_category: selectedTable.zone_category,
      table_fee: tableFee,
      ordered_items: orderedItems,
      fnb_total: fnbTotal,
      total_amount: totalAmount,
      booking_status: 'Confirmed',
      payment_status: 'Unpaid',
      special_notes: specialNotes,
    });

    setSubmitting(false);
    navigate(`/my-booking?code=${created.booking_code}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6B325]/25 text-[#2D312E]">
          <Sparkles className="w-3.5 h-3.5 text-[#D97757]" /> Reservasi Kunjungan
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#2D312E]">
          Booking Sudut Baca, Zona Bermain & Pre-Order Menu
        </h1>
        <p className="text-sm text-[#2D312E]/75 max-w-2xl">
          Pilih meja atau sudut baca favorit keluarga, tentukan jadwal sesi kunjungan, dan pesan
          hidangan lebih awal agar siap saat Anda tiba.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Pilih Meja / Zona */}
          <div className="rounded-2xl bg-white p-6 border border-[#5F7A61]/15 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#2D312E]">
              1. Pilih Zona & Meja ({tables.length} Pilihan)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tables.map((t) => {
                const active = t.id === selectedTable?.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTableId(t.id)}
                    className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                      active
                        ? 'bg-[#5F7A61]/10 border-[#5F7A61] ring-2 ring-[#5F7A61]/30'
                        : 'bg-[#FDFBF7] border-[#5F7A61]/15 hover:border-[#5F7A61]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#5F7A61] border border-[#5F7A61]/20">
                        {t.zone_category}
                      </span>
                      <span className="text-xs font-bold text-[#D97757]">
                        {formatRupiah(t.hourly_rate)}
                        {t.hourly_rate > 0 ? '/jam' : ''}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#2D312E] mt-2">
                      {t.table_name}
                    </h3>
                    <p className="text-xs text-[#2D312E]/70 mt-1 line-clamp-2">
                      {t.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs text-[#2D312E]/70">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#5F7A61]" /> Kapasitas {t.capacity} Orang
                      </span>
                      {active && (
                        <span className="text-[#5F7A61] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Dipilih
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Data Pengunjung & Jadwal */}
          <div className="rounded-2xl bg-white p-6 border border-[#5F7A61]/15 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#2D312E]">
              2. Data Ayah/Bunda & Jadwal Kunjungan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Nama Ayah / Bunda *
                </label>
                <input
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Contoh: Bunda Sarah"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Nomor WhatsApp Aktif *
                </label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Nama Panggilan Anak *
                </label>
                <input
                  type="text"
                  required
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="Contoh: Zayn"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Usia Anak
                </label>
                <select
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                >
                  <option value="1-2 Tahun">1-2 Tahun</option>
                  <option value="3-5 Tahun">3-5 Tahun</option>
                  <option value="6-8 Tahun">6-8 Tahun</option>
                  <option value="9+ Tahun">9+ Tahun</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Tanggal Kunjungan
                </label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Sesi Jam Kunjungan
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                >
                  <option value="09:00 - 11:00">Pagi (09:00 - 11:00)</option>
                  <option value="10:00 - 12:00">Pagi menjelang Siang (10:00 - 12:00)</option>
                  <option value="13:00 - 15:00">Siang (13:00 - 15:00)</option>
                  <option value="15:30 - 17:30">Sore (15:30 - 17:30)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Durasi Sewa (Jam)
                </label>
                <select
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                >
                  <option value={1}>1 Jam</option>
                  <option value={2}>2 Jam (Rekomendasi)</option>
                  <option value={3}>3 Jam</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D312E] mb-1">
                  Jumlah Tamu (Termasuk Anak)
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D312E] mb-1">
                Catatan Khusus (Opsional)
              </label>
              <input
                type="text"
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="Contoh: Butuh baby high chair, alergi kacang, atau ingin pinjam buku tertentu..."
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/25 text-sm"
              />
            </div>
          </div>

          {/* Step 3: Pre-order Menu F&B */}
          <div className="rounded-2xl bg-white p-6 border border-[#5F7A61]/15 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#2D312E]">
              3. Pre-Order Makanan & Minuman (Opsional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {menus.map((m) => {
                const qty = cart[m.id] || 0;
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/15 flex items-center gap-3"
                  >
                    <img
                      src={m.image_url}
                      alt={m.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#2D312E] truncate">{m.name}</p>
                      <p className="text-xs font-extrabold text-[#5F7A61]">
                        {formatRupiahNumber(m.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateCart(m.id, -1)}
                        className="w-7 h-7 rounded-xl bg-white border border-[#5F7A61]/25 flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCart(m.id, 1)}
                        className="w-7 h-7 rounded-xl bg-[#5F7A61] text-white flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl bg-white p-6 border-2 border-[#5F7A61] shadow-md space-y-5">
            <h3 className="font-extrabold text-lg text-[#2D312E]">
              Ringkasan Reservasi
            </h3>
            {selectedTable && (
              <div className="p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#5F7A61]/20 space-y-1">
                <span className="text-[11px] font-bold text-[#5F7A61]">
                  {selectedTable.zone_category}
                </span>
                <p className="font-bold text-base text-[#2D312E]">
                  {selectedTable.table_name}
                </p>
                <p className="text-xs text-[#2D312E]/70 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D97757]" /> {visitDate} • {timeSlot} (
                  {durationHours} Jam)
                </p>
              </div>
            )}

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-xs text-[#2D312E]/75">
                <span>Biaya Meja ({durationHours} Jam)</span>
                <span className="font-semibold">{formatRupiahNumber(tableFee)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#2D312E]/75">
                <span>Pre-Order F&B ({orderedItems.length} menu)</span>
                <span className="font-semibold">{formatRupiahNumber(fnbTotal)}</span>
              </div>
              <div className="pt-3 border-t border-[#5F7A61]/15 flex justify-between items-center font-extrabold text-base">
                <span>Estimasi Total</span>
                <span className="text-xl text-[#D97757]">
                  {formatRupiahNumber(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-2xl bg-[#D97757] hover:bg-[#c36547] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{submitting ? 'Memproses...' : 'Konfirmasi & Terbitkan E-Ticket'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
