import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, BellPlus, BellRing, ClipboardList, ListPlus, Sparkles } from 'lucide-react';
import { useIslandStore } from '@/store/islandStore';
import { cn } from '@/lib/utils';

// Kapsul selalu hitam di kedua tema, jadi warna ikon memakai nilai tetap (bukan token tema)
const KINDS = {
  welcome: { icon: Sparkles, tone: 'bg-[#D8CEE8] text-[#18181B]' },
  task: { icon: ListPlus, tone: 'bg-[#DCFCE7] text-[#166534]' },
  'admin-task': { icon: ClipboardList, tone: 'bg-[#F5D0FE] text-[#701A75]' },
  'reminder-set': { icon: BellPlus, tone: 'bg-[#FEF3C7] text-[#92400E]' },
  reminder: { icon: BellRing, tone: 'bg-[#FEF3C7] text-[#92400E]', ring: true },
  summary: { icon: Bell, tone: 'bg-[#D8CEE8] text-[#18181B]' },
};

const PILL = { width: 120, height: 36 };
const OPEN_MS = 3800; // lama island terbuka
const HOVER_RESUME_MS = 1500; // sisa waktu setelah kursor keluar
const PILL_MS = 260; // jeda kapsul kecil sebelum melebar / sebelum hilang

const openWidth = () => Math.min(380, (typeof window === 'undefined' ? 380 : window.innerWidth) - 32);

/**
 * Popup bergaya Dynamic Island: kapsul kecil muncul di tengah atas, melebar
 * menampilkan isi, lalu mengecil dan hilang. Klik untuk menutup lebih cepat.
 */
export function DynamicIsland() {
  const current = useIslandStore((s) => s.queue[0]);
  const shift = useIslandStore((s) => s.shift);
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState('pill'); // pill → open → closing
  const timer = useRef();

  const clear = () => clearTimeout(timer.current);

  const close = useCallback(() => {
    clearTimeout(timer.current);
    if (reduce) return shift();
    setPhase('closing');
    timer.current = setTimeout(shift, PILL_MS);
  }, [reduce, shift]);

  // Siklus per item: kapsul → terbuka → tutup
  useEffect(() => {
    if (!current) return undefined;
    if (reduce) {
      setPhase('open');
      timer.current = setTimeout(close, OPEN_MS);
    } else {
      setPhase('pill');
      timer.current = setTimeout(() => {
        setPhase('open');
        timer.current = setTimeout(close, OPEN_MS);
      }, PILL_MS);
    }
    return clear;
  }, [current, reduce, close]);

  const kind = KINDS[current?.kind] ?? KINDS.summary;
  const Icon = kind.icon;
  const open = phase === 'open';
  const spring = reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence mode="wait">
        {current && (
          <motion.button
            key={current.id}
            type="button"
            onClick={close}
            // Jeda hanya saat terbuka; fase kapsul/tutup jangan sampai tertahan
            onMouseEnter={() => phase === 'open' && clear()}
            onMouseLeave={() => {
              if (phase !== 'open') return;
              clear();
              timer.current = setTimeout(close, HOVER_RESUME_MS);
            }}
            title="Klik untuk menutup"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.85 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              width: open ? openWidth() : PILL.width,
              height: open ? 'auto' : PILL.height,
              borderRadius: open ? 26 : 18,
            }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.85, transition: { duration: 0.18 } }}
            transition={spring}
            className="pointer-events-auto overflow-hidden bg-black text-left text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45)] ring-1 ring-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
          >
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)', transition: { delay: reduce ? 0 : 0.08, duration: 0.2 } }}
                  exit={{ opacity: 0, filter: 'blur(4px)', transition: { duration: 0.1 } }}
                  className="flex items-center gap-3 py-2.5 pr-4 pl-2.5"
                >
                  <motion.span
                    className={cn('grid size-9 shrink-0 place-items-center rounded-full', kind.tone)}
                    animate={kind.ring && !reduce ? { rotate: [0, -14, 12, -8, 6, 0] } : undefined}
                    transition={{ duration: 0.7, delay: 0.25 }}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                  </motion.span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] leading-5 font-semibold">{current.title}</span>
                    {current.description && (
                      <span className="line-clamp-2 block text-[12px] leading-[17px] text-white/60">{current.description}</span>
                    )}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
