export function formatTime(t: string | null | undefined): string {
  if (!t) return '--:--';
  // Accepts "HH:mm[:ss]" or ISO timestamps; shows HH:mm.
  const m = /T?(\d{1,2}):(\d{2})/.exec(t);
  if (!m) return t;
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!m) return dateStr;
  return `${parseInt(m[3], 10)} ${MONTHS[parseInt(m[2], 10) - 1]} ${m[0].slice(0, 4)}`;
}

export function formatMoney(n: number | null | undefined): string {
  if (n === null || n === undefined) return '-';
  return n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
}

/** Current date in Asia/Kolkata as YYYY-MM-DD. */
export function istToday(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return parts;
}

/** Whole days from today (IST) until the given journey date. Positive = in future. */
export function daysUntilJourney(journeyDate: string): number {
  const today = istToday();
  const [ty, tm, td] = today.split('-').map(Number);
  const [jy, jm, jd] = journeyDate.slice(0, 10).split('-').map(Number);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const journeyUtc = Date.UTC(jy, jm - 1, jd);
  return Math.round((journeyUtc - todayUtc) / 86_400_000);
}

export interface RefundTier {
  label: string;
  percent: number;
}

/** Refund preview tiers (display only — the database decides the real amount). */
export function refundTier(daysLeft: number): RefundTier {
  if (daysLeft > 7) return { label: 'More than 7 days before journey', percent: 90 };
  if (daysLeft >= 3) return { label: '3 to 7 days before journey', percent: 50 };
  if (daysLeft >= 1) return { label: '1 to 2 days before journey', percent: 25 };
  return { label: 'Same day or past journey', percent: 0 };
}

export function durationMinutes(dep: string, arr: string): number {
  const parse = (t: string) => {
    const m = /(\d{1,2}):(\d{2})/.exec(t);
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : 0;
  };
  let mins = parse(arr) - parse(dep);
  if (mins < 0) mins += 24 * 60;
  return mins;
}

export function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
