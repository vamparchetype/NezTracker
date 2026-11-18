import { motion } from 'framer-motion';
import CountUp from '@/components/reactbits/CountUp';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { useThemeStore } from '@/store/themeStore';
import { cn } from '@/lib/utils';

const VARIANTS = {
  default: 'bg-card text-card-foreground',
  dark: 'bg-surface-dark text-white',
  lavender: 'bg-lavender text-on-pastel',
  mint: 'bg-mint text-on-pastel',
  cream: 'bg-cream text-on-pastel',
};

// "12" / 12 / "45%" → angka yang bisa dianimasikan; selain itu (mis. "–") tampil apa adanya.
const parseValue = (value) => {
  if (typeof value === 'number') return { number: value, suffix: '' };
  const m = /^(\d+(?:\.\d+)?)(%?)$/.exec(String(value ?? ''));
  return m ? { number: Number(m[1]), suffix: m[2] } : null;
};

export function KpiValue({ value, className }) {
  const parsed = parseValue(value);
  if (!parsed) return <span className={className}>{value}</span>;
  return <CountUp to={parsed.number} suffix={parsed.suffix} duration={1.1} className={className} />;
}

export function KpiCard({ label, value, hint, icon: Icon, variant = 'default', index = 0, className }) {
  const dark = variant === 'dark';
  const darkMode = useThemeStore((s) => s.resolved) === 'dark';
  const onDarkSurface = dark || darkMode;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      className={cn('h-full', className)}
    >
      <SpotlightCard
        theme={onDarkSurface ? 'dark' : 'light'}
        spotlightColor={onDarkSurface ? '#D8CEE8' : '#7C3AED'}
        intensity={onDarkSurface ? 0.1 : 0.22}
        spotlightSize={220}
        borderGlow={0.5}
        proximity={40}
        flare={false}
        className={cn('flex h-full flex-col justify-between gap-4 rounded-xl p-5 shadow-card md:p-6', VARIANTS[variant])}
      >
        <div className="flex items-center justify-between gap-2">
          <p className={cn('text-caption', dark ? 'text-white/60' : 'opacity-70')}>{label}</p>
          {Icon && (
            <div className={cn('grid size-9 place-items-center rounded-full', dark ? 'bg-white/10' : 'bg-white/60 dark:bg-white/10')}>
              <Icon className="size-4" />
            </div>
          )}
        </div>
        <div>
          <p className="text-kpi">
            <KpiValue value={value} />
          </p>
          {hint && <p className={cn('mt-1 truncate text-caption', dark ? 'text-white/60' : 'opacity-70')}>{hint}</p>}
        </div>
      </SpotlightCard>
    </motion.div>
  );
}
