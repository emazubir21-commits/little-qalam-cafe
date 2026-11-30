import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookOpen, Compass, Ticket, CalendarPlus, Menu, X } from 'lucide-react';
import { cafeService } from '../services/cafeService';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isSupabase = cafeService.isUsingSupabase();

  const navItems = [
    { to: '/', label: 'Beranda', icon: BookOpen },
    { to: '/explore', label: 'Menu & Koleksi', icon: Compass },
    { to: '/my-booking', label: 'Cek Tiket & Pesanan', icon: Ticket },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#5F7A61]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 group shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src="/little-qalam-logo.png"
              alt="Little Qalam Reading & Play Café"
              className="h-12 sm:h-14 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-[#5F7A61] text-[#FDFBF7] shadow-sm'
                        : 'text-[#2D312E]/80 hover:bg-[#5F7A61]/10 hover:text-[#2D312E]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right CTA & Mode indicator */}
          <div className="hidden md:flex items-center gap-3">
            <span
              className="px-2.5 py-1 rounded-xl text-[11px] font-medium border border-[#5F7A61]/25 bg-white text-[#5F7A61]"
              title={
                isSupabase
                  ? 'Terhubung ke database Supabase'
                  : 'Mode Lokal Aktif (localStorage fallback)'
              }
            >
              {isSupabase ? '● Cloud DB' : '● Local Storage'}
            </span>
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[#D97757] text-white hover:bg-[#c56748] shadow-sm transition-all"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Reservasi Meja</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2.5 rounded-2xl text-[#2D312E] hover:bg-[#5F7A61]/10 transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FDFBF7] border-b border-[#5F7A61]/15 px-4 pt-2 pb-5 space-y-2 shadow-lg">
          <div className="pb-2 mb-2 border-b border-[#5F7A61]/10 flex items-center justify-between">
            <span className="text-xs text-[#2D312E]/70 italic">
              Little Steps, Big Learning — Sip, Read, and Play
            </span>
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-[#5F7A61]/10 text-[#5F7A61]">
              {isSupabase ? 'Supabase Aktif' : 'Mode LocalStorage'}
            </span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#5F7A61] text-white'
                      : 'text-[#2D312E] hover:bg-[#5F7A61]/10'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-2">
            <Link
              to="/booking"
              onClick={() => setMobileOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold bg-[#D97757] text-white shadow-sm"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Reservasi Meja & Sudut Baca</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
