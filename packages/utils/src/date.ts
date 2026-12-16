export type Lang = 'uz' | 'ru';

/** Backend sanani UTC'da beradi; ko‘rsatish — Toshkent vaqtida (UTC+5). */
export const TASHKENT_TZ = 'Asia/Tashkent';

/*
 * O‘zbekcha oy nomlari qo‘lda: brauzerlarning Intl ma'lumotida uz-Latn oylari ko‘pincha yo‘q
 * (Chrome "M12" chiqaradi). Ruscha — Intl orqali (hamma joyda to‘liq).
 */
const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
] as const;

export type DateStyle = 'date' | 'datetime' | 'time';

interface Parts {
  year: number;
  month: number; // 1–12
  day: number;
  hour: string;
  minute: string;
}

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TASHKENT_TZ,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Toshkent vaqtidagi sana qismlari (faqat raqamlar — har qanday Intl'da ishonchli). */
function tashkentParts(date: Date): Parts {
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    partsFormatter.formatToParts(date).find((p) => p.type === type)?.value ?? '';
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour: get('hour').padStart(2, '0'),
    minute: get('minute').padStart(2, '0'),
  };
}

const toDate = (value: string | number | Date): Date | null => {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const uzDayMonth = (p: Parts) => `${p.day}-${UZ_MONTHS[p.month - 1]}`;

const RU_OPTIONS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  date: { day: 'numeric', month: 'long', year: 'numeric' },
  datetime: { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  time: { hour: '2-digit', minute: '2-digit' },
};

/** "15-dekabr, 2026" · "15-dekabr, 2026, 01:25" · "01:25" (Toshkent vaqti). */
export function formatDate(
  value: string | number | Date,
  lang: Lang = 'uz',
  style: DateStyle = 'date',
): string {
  const date = toDate(value);
  if (!date) return '';
  if (lang === 'ru') {
    return new Intl.DateTimeFormat('ru-RU', {
      ...RU_OPTIONS[style],
      hourCycle: 'h23',
      timeZone: TASHKENT_TZ,
    }).format(date);
  }
  const p = tashkentParts(date);
  const time = `${p.hour}:${p.minute}`;
  if (style === 'time') return time;
  const day = `${uzDayMonth(p)}, ${p.year}`;
  return style === 'datetime' ? `${day}, ${time}` : day;
}

/**
 * Sana oralig‘i (banner muddati), yilsiz: "12–19-dekabr" / "29-noyabr – 5-dekabr";
 * ruscha: "12–19 декабря". Toshkent vaqtida.
 */
export function formatDateRange(
  start: string | number | Date,
  end: string | number | Date,
  lang: Lang = 'uz',
): string {
  const a = toDate(start);
  const b = toDate(end);
  if (!a || !b) return '';
  if (lang === 'ru') {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      timeZone: TASHKENT_TZ,
    }).formatRange(a, b);
  }
  const pa = tashkentParts(a);
  const pb = tashkentParts(b);
  if (pa.year === pb.year && pa.month === pb.month) {
    return pa.day === pb.day ? uzDayMonth(pa) : `${pa.day}–${uzDayMonth(pb)}`;
  }
  return `${uzDayMonth(pa)} – ${uzDayMonth(pb)}`;
}
