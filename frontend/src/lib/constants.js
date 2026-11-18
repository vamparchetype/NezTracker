export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis'];

export const STATUS = {
  belum_dikerjakan: { label: 'Belum Dikerjakan', short: 'Belum', className: 'bg-nested text-muted-foreground', dot: 'bg-subtle-foreground' },
  sedang_dikerjakan: { label: 'Sedang Dikerjakan', short: 'Dikerjakan', className: 'bg-lavender text-foreground', dot: 'bg-lavender-deep' },
  selesai: { label: 'Selesai', short: 'Selesai', className: 'bg-mint text-on-mint', dot: 'bg-success' },
};
export const STATUS_ORDER = ['belum_dikerjakan', 'sedang_dikerjakan', 'selesai'];

export const PRIORITY = {
  rendah: { label: 'Rendah', className: 'bg-nested text-muted-foreground' },
  sedang: { label: 'Sedang', className: 'bg-cream text-on-cream' },
  tinggi: { label: 'Tinggi', className: 'bg-error-container text-on-error-container' },
};

export const TASK_TYPE = {
  individu: { label: 'Individu', className: 'bg-pink text-foreground' },
  kelompok: { label: 'Kelompok', className: 'bg-lavender text-foreground' },
};

export const SOURCE = {
  manual: { label: 'Pribadi', className: 'bg-nested text-muted-foreground' },
  admin: { label: 'Dari Admin', className: 'bg-primary text-primary-foreground' },
};

export const NO_DAY = 'Tanpa jadwal';

// Warna aksen per hari untuk kartu jadwal
export const DAY_ACCENT = {
  Senin: 'bg-lavender',
  Selasa: 'bg-mint',
  Rabu: 'bg-cream',
  Kamis: 'bg-pink',
  [NO_DAY]: 'bg-sky',
};
