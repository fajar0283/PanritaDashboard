import React from 'react';
import { Mail, MapPin } from 'lucide-react';
import { STUDIO, TEAM_MEMBERS } from '../data/studioData';

export const AboutAndClientsSection: React.FC = () => {
  return (
    <section
      id="tentang"
      className="bg-white dark:bg-[#0B0C10] border-b border-neutral-200 dark:border-neutral-800 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Studio Profile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-16 border-b border-neutral-200 dark:border-neutral-800">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-3">
              Tentang Kami
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white leading-[1.15]">
              Bikin brand kamu lebih dikenal, mulai dari UMKM hingga bisnis berkembang dengan karya visual yang berkarakter.
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-end gap-5">
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Panrita Design Studio membantu brand lokal tampil beda lewat desain logo, feed media sosial, hingga kemasan siap cetak. Pilih paket Basic atau Standard, hitung estimasi langsung, dan pantau progres pesanan lewat portal klien.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-700 dark:text-neutral-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#023BA6] dark:text-[#BDDF16]" />
                <span>{STUDIO.location}</span>
              </span>
              <a
                href={`mailto:${STUDIO.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#023BA6] dark:hover:text-[#BDDF16] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#023BA6] dark:text-[#BDDF16]" />
                <span>{STUDIO.email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="py-16 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-2">
                Tim Kami
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
                Orang-orang di balik setiap proyek.
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="p-6 sm:p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141720] flex items-start gap-5"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#023BA6] dark:bg-[#BDDF16] text-white dark:text-[#0B0C10] font-bold text-lg flex items-center justify-center shrink-0">
                  {member.initials}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-neutral-950 dark:text-white">
                    {member.name}
                  </h4>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#023BA6] dark:text-[#BDDF16] mt-1 mb-3">
                    {member.role}
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clients Banner */}
        <div className="pt-16">
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-2">
              Klien Kami
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
              Dipercaya brand, komunitas, dan instansi.
            </h3>
          </div>

          <div className="max-w-4xl mx-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white p-4 sm:p-6 overflow-hidden">
            <img
              src={STUDIO.clientsBanner}
              alt={STUDIO.clientsAlt}
              loading="lazy"
              className="w-full h-auto object-contain mx-auto"
            />
          </div>

          <p className="mt-5 text-center text-xs text-neutral-500 dark:text-neutral-400">
            {STUDIO.clientsList.join(' · ')}
          </p>
        </div>
      </div>
    </section>
  );
};
