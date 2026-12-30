const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTHS_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

/** "2026-12-02" -> "2 Desember 2026" */
export function formatDateLongID(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  return `${day} ${MONTHS_ID[month - 1] ?? ''} ${year}`;
}

/** "2026-12-02" -> "02 Des" */
export function formatDateShortBadge(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [, month, day] = parts;
  return `${String(day).padStart(2, '0')} ${MONTHS_SHORT_ID[month - 1] ?? ''}`;
}

/** "2026-12-02" -> "2026-12-03" */
export function addDaysISO(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  dt.setUTCDate(dt.getUTCDate() + days);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** ISO timestamp -> "11.20" (WIB format matching reference PNG) */
export function formatTimeWIB(isoTimestamp: string): string {
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return '--.--';
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Jakarta',
    }).format(dt);
    return formatted.replace(':', '.');
  } catch {
    return `${String(dt.getHours()).padStart(2, '0')}.${String(dt.getMinutes()).padStart(2, '0')}`;
  }
}

/** Create ISO timestamp matching the chosen business date and current clock time in WIB */
export function createTimestampForDate(businessDate: string): string {
  const now = new Date();
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(now);
  return `${businessDate}T${timeParts}+07:00`;
}

/** "2026-12-02" -> check if within last N days (inclusive) of target date */
export function isWithinDays(dateStr: string, targetDateStr: string, dayCount: number): boolean {
  const [ty, tm, td] = targetDateStr.split('-').map(Number);
  const [dy, dm, dd] = dateStr.split('-').map(Number);
  const target = Date.UTC(ty, tm - 1, td);
  const current = Date.UTC(dy, dm - 1, dd);
  const diffDays = (target - current) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays < dayCount;
}

/** Check same year & month */
export function isSameMonth(dateStr: string, targetDateStr: string): boolean {
  return dateStr.slice(0, 7) === targetDateStr.slice(0, 7);
}
