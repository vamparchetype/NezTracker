import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarCheck2, BellRing, Users } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import Aurora from '@/components/reactbits/Aurora';
import BlurText from '@/components/reactbits/BlurText';
import ShinyText from '@/components/reactbits/ShinyText';
import { useThemeStore } from '@/store/themeStore';

const HIGHLIGHTS = [
  { icon: CalendarCheck2, title: 'Jadwal Senin–Kamis', text: 'Tugas otomatis tertaut ke mata kuliah hari ini.', bg: 'bg-lavender' },
  { icon: Users, title: 'Individu & Kelompok', text: 'Pisahkan beban tugas pribadi dan tugas tim.', bg: 'bg-mint' },
  { icon: BellRing, title: 'Pengingat Tenggat', text: 'H-1, 3 jam sebelum, atau waktu pilihanmu.', bg: 'bg-cream' },
];

// Split-screen: kiri panel visual, kanan form (DESIGN.md §4)
export function AuthLayout() {
  const darkMode = useThemeStore((s) => s.resolved) === 'dark';
  return (
    <div className="grid min-h-svh place-items-center bg-background p-4 md:p-8">
      <div className="grid w-full max-w-[1120px] overflow-hidden rounded-2xl bg-card shadow-card lg:grid-cols-2">
        <section className="relative isolate hidden flex-col justify-between gap-10 overflow-hidden bg-surface-dark p-10 text-white lg:flex">
          {/* Aurora ungu tua, opasitas rendah: teks putih di atasnya tetap ≥ 4.5:1 */}
          <Aurora
            className="pointer-events-none !absolute inset-0 -z-10"
            colorStops={['#5B21B6', '#7C3AED', '#A78BFA']}
            opacity={0.35}
            amplitude={0.8}
            blend={0.6}
            height={0.42}
            layers={2}
            speed={0.5}
            mouseInteraction={false}
          />
          <Logo inverted />
          <div>
            <h2 className="mt-5 text-[32px] leading-[40px] font-semibold tracking-[-0.02em]">
              <BlurText as="span" text="Pantau," trigger="load" delay={60} blur={8} distance={16} />
              <BlurText as="span" text="Semua Tugas Kuliahmu." trigger="load" delay={60} blur={8} distance={16} />
            </h2>
            <p className="mt-3 max-w-md text-white/60">
              Setiap mahasiswa punya beban tugas yang berbeda. NezTracker membantumu memantau milikmu sendiri.
            </p>
          </div>
          <div className="grid gap-3">
            {HIGHLIGHTS.map((h, i) => (
              <motion.div
                key={h.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="flex items-center gap-4 rounded-lg bg-white/5 p-4"
              >
                <div className={`grid size-10 shrink-0 place-items-center rounded-md ${h.bg} text-on-pastel`}>
                  <h.icon className="size-5" />
                </div>
                <div>
                  <p className="font-semibold">{h.title}</p>
                  <p className="text-caption text-white/60">{h.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="relative flex flex-col p-6 sm:p-10">
          <div className="mb-8 flex items-center justify-between">
            <div className="lg:hidden">
              <Logo />
            </div>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
            <Outlet />
          </div>
        </section>
      </div>
    </div>
  );
}
