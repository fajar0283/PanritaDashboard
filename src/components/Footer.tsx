import React from 'react';
import { STUDIO } from '../data/studioData';

interface FooterProps {
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenTracker, onOpenAdmin }) => {
  return (
    <footer className="bg-neutral-50 dark:bg-[#0F1117] text-neutral-600 dark:text-neutral-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-neutral-200 dark:border-neutral-800">
          <div className="md:col-span-5">
            <a
              href="#beranda"
              className="inline-flex items-center gap-2.5 font-bold text-neutral-950 dark:text-white text-base mb-3"
            >
              <img
                src={STUDIO.logo}
                alt="Panrita Design Studio"
                className="h-7 w-auto object-contain"
              />
              <span>{STUDIO.name}</span>
            </a>
            <p className="text-sm leading-relaxed max-w-sm">
              Studio branding dan desain grafis di Makassar yang membantu UMKM hingga bisnis berkembang tampil konsisten dan mudah dikenali.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-900 dark:text-white mb-4">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#beranda" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#portofolio" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Portofolio
                </a>
              </li>
              <li>
                <a href="#katalog" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Katalog UMKM
                </a>
              </li>
              <li>
                <a href="#layanan" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Layanan
                </a>
              </li>
              <li>
                <a href="#cara-order" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Cara Order
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTracker}
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors"
                >
                  Lacak Pesanan
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-900 dark:text-white mb-4">
              Kontak
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`https://wa.me/${STUDIO.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors font-mono tabular-nums"
                >
                  {STUDIO.whatsappDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${STUDIO.email}`}
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors"
                >
                  {STUDIO.email}
                </a>
              </li>
              <li>
                <a
                  href={STUDIO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors"
                >
                  Instagram {STUDIO.instagramHandle}
                </a>
              </li>
              <li>{STUDIO.location}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <span>© 2027 {STUDIO.name}. Hak cipta dilindungi.</span>
          <div className="flex items-center gap-4">
            <span>{STUDIO.tagline}</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-semibold text-neutral-700 dark:text-neutral-300 hover:text-[#023BA6] dark:hover:text-[#BDDF16] transition-colors"
            >
              Panel Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
