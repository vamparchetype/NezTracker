import { differenceInMinutes, format, formatDistanceToNowStrict, isPast } from 'date-fns';
import { id } from 'date-fns/locale';

export const fmtDate = (d, pattern = 'd MMM yyyy') => format(new Date(d), pattern, { locale: id });
export const fmtDateTime = (d) => format(new Date(d), "EEE, d MMM yyyy '·' HH:mm", { locale: id });
export const fmtRelative = (d) => formatDistanceToNowStrict(new Date(d), { locale: id, addSuffix: true });

// Label & nada tenggat untuk kartu tugas
export const deadlineInfo = (due, status) => {
  const date = new Date(due);
  if (status === 'selesai') return { text: fmtDateTime(date), tone: 'muted' };
  if (isPast(date)) return { text: `Terlambat ${formatDistanceToNowStrict(date, { locale: id })}`, tone: 'error' };
  const mins = differenceInMinutes(date, new Date());
  if (mins <= 48 * 60) return { text: `Tenggat ${fmtRelative(date)}`, tone: 'warning' };
  return { text: fmtDateTime(date), tone: 'muted' };
};

// Nilai untuk <input type="datetime-local"> dalam waktu lokal
export const toLocalInput = (d) => {
  const date = new Date(d);
  const off = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - off).toISOString().slice(0, 16);
};

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
