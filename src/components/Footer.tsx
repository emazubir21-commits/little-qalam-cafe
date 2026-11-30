import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, MapPin, Phone, Heart, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#2D312E] text-[#FDFBF7] mt-16 border-t border-[#5F7A61]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#5F7A61] text-[#FDFBF7] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[#FDFBF7]">
                  Little Qalam Reading & Play Café
                </h3>
                <p className="text-xs text-[#E6B325] font-medium">
                  Little Steps, Big Learning — Sip, Read, and Play
                </p>
              </div>
            </div>
            <p className="text-sm text-[#FDFBF7]/75 max-w-md leading-relaxed">
              Ruang tumbuh ramah anak dan tempat rehat hangat bagi orang tua. Nikmati ratusan
              koleksi buku cerita bergambar, permainan papan edukatif, serta sajian sehat bebas
              MSG dalam suasana yang tenang.
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#5F7A61]/25 text-[#E6B325] text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sudut Baca Nyaman • Area Montessori • Kafe Keluarga</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm uppercase tracking-wider text-[#E6B325]">
              Navigasi Pengunjung
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FDFBF7]/80">
              <li>
                <Link to="/" className="hover:text-[#E6B325] transition-colors">
                  Beranda & Zona Ruangan
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-[#E6B325] transition-colors">
                  Menu Kafe & Koleksi Buku
                </Link>
              </li>
              <li>
                <Link to="/booking" className="hover:text-[#E6B325] transition-colors">
                  Reservasi Sudut Baca & Meja
                </Link>
              </li>
              <li>
                <Link to="/my-booking" className="hover:text-[#E6B325] transition-colors">
                  Cek E-Ticket & Tambah Pesanan F&B
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#E6B325] transition-colors text-[#FDFBF7]/60">
                  Panel Admin Staf
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Info & Hours */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm uppercase tracking-wider text-[#E6B325]">
              Jam Buka & Lokasi
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FDFBF7]/80">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                <span>Selasa – Minggu, 09.00 – 20.00 WIB (Senin Libur Perawatan Ruang &amp; Buku)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                <span>Jl. Teuku Umar No. 48, Setui, Kec. Baiturrahman, Kota Banda Aceh, Aceh 23243</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                <span>WhatsApp Kafe: +62 852-6041-8890</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FDFBF7]/60">
          <p>© {new Date().getFullYear()} Little Qalam Reading & Play Café. Seluruh hak cipta dilindungi.</p>
          <p className="flex items-center gap-1">
            Dirancang dengan <Heart className="w-3.5 h-3.5 text-[#D97757] fill-[#D97757]" /> untuk
            Keluarga & Pembaca Cilik Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
};
