// Hari kuliah dihitung di zona waktu Asia/Jakarta
const TZ = 'Asia/Jakarta';
const NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const CLASS_DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis'];

export const todayName = (date = new Date()) => {
  const short = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(date);
  const idx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(short);
  return NAMES[idx];
};

// Format tanggal + jam dalam WIB, mis. "20 Nov 2026, 23.59"
export const formatWib = (date) =>
  new Intl.DateTimeFormat('id-ID', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' }).format(date);

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000; // Asia/Jakarta tidak memakai DST
export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Senin 00:00 WIB dari minggu yang memuat `date`
export const weekStartWib = (date = new Date()) => {
  const shifted = new Date(date.getTime() + WIB_OFFSET_MS);
  const sinceMonday = (shifted.getUTCDay() + 6) % 7;
  const midnight = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate() - sinceMonday);
  return new Date(midnight - WIB_OFFSET_MS);
};

export const nextClassDay = (date = new Date()) => {
  const today = todayName(date);
  const order = NAMES;
  let i = order.indexOf(today);
  for (let step = 1; step <= 7; step++) {
    const name = order[(i + step) % 7];
    if (CLASS_DAYS.includes(name)) return name;
  }
  return 'Senin';
};
