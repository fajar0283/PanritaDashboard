import React, { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { STUDIO } from '../data/studioData';

interface NavbarProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenTracker: () => void;
}

const NAV_LINKS = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#portofolio', label: 'Portofolio' },
  { href: '#katalog', label: 'Katalog UMKM' },
  { href: '#layanan', label: 'Layanan' },
  { href: '#cara-order', label: 'Cara Order' },
  { href: '#tentang', label: 'Tentang Kami' },
];

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  onToggleTheme,
  onOpenTracker,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-white/95 dark:bg-[#0B0C10]/95 backdrop-blur-md border-neutral-200 dark:border-neutral-800'
          : 'bg-white dark:bg-[#0B0C10] border-neutral-200/70 dark:border-neutral-800/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Clean Brand Lockup */}
        <a
          href="#beranda"
          className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap font-bold text-neutral-900 dark:text-white tracking-tight text-base"
        >
          <img
            src={STUDIO.logo}
            alt="Panrita Design Studio"
            className="h-7 w-auto object-contain shrink-0"
          />
          <span>{STUDIO.shortName}</span>
        </a>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme Toggle + Lacak Pesanan */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
            title={darkMode ? 'Mode terang' : 'Mode gelap'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition-colors shrink-0"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenTracker}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#023BA6] hover:bg-[#022E82] dark:bg-[#BDDF16] dark:hover:bg-[#A9C812] text-white dark:text-[#0B0C10] px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>Lacak Pesanan</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition-colors shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0B0C10]">
          <nav
            aria-label="Navigasi seluler"
            className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:text-white dark:hover:bg-neutral-900 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenTracker();
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#023BA6] dark:bg-[#BDDF16] text-white dark:text-[#0B0C10] px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Lacak Pesanan</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
