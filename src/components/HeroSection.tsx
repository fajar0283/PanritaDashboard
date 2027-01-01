import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, STUDIO } from '../data/studioData';

const LOGO_SLICES = Array.from({ length: 16 }, (_, idx) => {
  const z = -15 + idx * 2;
  const brightness = idx === 15 ? 1 : 0.45 + (idx / 15) * 0.32;
  return { z, brightness };
});

export const HeroSection: React.FC = () => {
  const [clock, setClock] = useState<string>('');
  const stageRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        setClock(
          new Date().toLocaleTimeString('id-ID', {
            timeZone: 'Asia/Makassar',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        );
      } catch {
        setClock('');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let px = -9999;
    let py = -9999;
    let k = 0;
    let tx = 0;
    let ty = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const animate = (t: number) => {
      const stage = stageRef.current;
      const logo = logoRef.current;
      if (stage && logo) {
        const r = stage.getBoundingClientRect();
        const dx = px - r.left - r.width / 2;
        const dy = py - r.top - r.height / 2;
        const g = Math.max(0, 1 - Math.hypot(dx, dy) / 500);
        k += (g - k) * 0.04;
        tx += ((dx / 500) * g * 26 - tx) * 0.05;
        ty += ((dy / 500) * g * 20 - ty) * 0.05;
        const w = Math.sin(t / 180) * k;
        logo.style.transform = `translateY(${Math.sin(t / 950) * 8}px) rotateX(${
          -ty + w * 3.5
        }deg) rotateY(${-18 + Math.sin(t / 1900) * 9 + tx + w * 8}deg) rotateZ(${
          w * 4
        }deg)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const waHeroUrl = buildWhatsAppUrl('Halo Panrita, saya mau mulai proyek desain.');

  return (
    <section
      id="beranda"
      className="relative bg-white dark:bg-[#0B0C10] border-b border-neutral-200 dark:border-neutral-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 lg:pt-20 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Typography Column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-5">
              {STUDIO.tagline}
            </p>

            <h1 className="text-[clamp(2.4rem,5.2vw,4.35rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-neutral-950 dark:text-white mb-6">
              Bikin Brand Kamu{' '}
              <span className="text-[#023BA6] dark:text-[#BDDF16]">Lebih Dikenal.</span>
            </h1>

            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl mb-8">
              Kami merancang logo, kemasan, dan konten digital yang bikin brand kamu mudah dikenali — untuk UMKM hingga bisnis berkembang.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={waHeroUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#023BA6] hover:bg-[#022E82] dark:bg-[#BDDF16] dark:hover:bg-[#A9C812] text-white dark:text-[#0B0C10] px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Mulai Proyek</span>
              </a>

              <a
                href="#portofolio"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-white text-neutral-900 dark:text-white px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Lihat Portofolio</span>
                <ArrowDown className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </div>

          {/* Right Interactive 3D Logo Showcase */}
          <div className="lg:col-span-5">
            <div
              ref={stageRef}
              role="img"
              aria-label="Logo Panrita Design Studio tiga dimensi"
              className="logo-stage relative w-full aspect-square max-w-[440px] mx-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-[radial-gradient(circle_at_70%_40%,#023BA6_0%,#06132E_68%)] dark:bg-[radial-gradient(circle_at_70%_40%,#023BA6_0%,#090D1A_72%)] flex items-center justify-center overflow-hidden"
            >
              <span
                aria-hidden="true"
                className="absolute w-[78%] aspect-square rounded-full border border-dashed border-white/20"
              />
              <span
                aria-hidden="true"
                className="absolute w-[96%] aspect-[3/1] rounded-full border border-[#BDDF16]/45 -rotate-12"
              />
              <div
                ref={logoRef}
                className="logo-3d relative w-[48%] aspect-[186/166]"
              >
                {LOGO_SLICES.map((slice) => (
                  <i
                    key={slice.z}
                    className="logo-3d-slice"
                    style={{
                      transform: `translateZ(${slice.z}px)`,
                      filter: `brightness(${slice.brightness.toFixed(2)})`,
                    }}
                  />
                ))}
              </div>
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-white/75 font-mono tabular-nums">
                <span>{STUDIO.shortName}</span>
                <span>EST. MAKASSAR</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Metadata Row */}
        <div className="mt-12 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-sm text-neutral-600 dark:text-neutral-400">
          <a
            href={STUDIO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-neutral-900 dark:text-white hover:text-[#023BA6] dark:hover:text-[#BDDF16] transition-colors"
          >
            <span>Instagram {STUDIO.instagramHandle}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <a
            href="#layanan"
            className="hidden sm:inline-flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white transition-colors"
          >
            <span>Gulir ke bawah</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </a>

          <span className="font-mono text-xs sm:text-sm tabular-nums text-neutral-700 dark:text-neutral-300">
            {STUDIO.location}
            {clock ? ` · ${clock} WITA` : ''}
          </span>
        </div>
      </div>
    </section>
  );
};
