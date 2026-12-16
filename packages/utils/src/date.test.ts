import { describe, expect, it } from 'vitest';
import { formatDate, formatDateRange } from './date';

// 20:25 UTC = Toshkentda ertasi kuni 01:25
const ISO = '2026-12-14T20:25:13.261Z';

describe('formatDate', () => {
  it('uz — Toshkent vaqtida', () => {
    expect(formatDate(ISO)).toBe('15-dekabr, 2026');
    expect(formatDate(ISO, 'uz', 'datetime')).toBe('15-dekabr, 2026, 01:25');
    expect(formatDate(ISO, 'uz', 'time')).toBe('01:25');
  });
  it('ru', () => {
    expect(formatDate(ISO, 'ru')).toBe('15 декабря 2026 г.');
    expect(formatDate(ISO, 'ru', 'time')).toBe('01:25');
  });
  it('Date va timestamp qabul qiladi', () => {
    expect(formatDate(new Date(ISO), 'uz', 'time')).toBe('01:25');
    expect(formatDate(Date.parse(ISO), 'uz', 'time')).toBe('01:25');
  });
  it('noto‘g‘ri sana — bo‘sh satr', () => {
    expect(formatDate('not-a-date')).toBe('');
  });
});

describe('formatDateRange', () => {
  // Backend: 2026-12-11T19:00Z = Toshkentda 12-dekabr 00:00; 2026-12-19T18:59Z = 19-dekabr 23:59
  const start = '2026-12-11T19:00:00.000Z';
  const end = '2026-12-19T18:59:59.000Z';
  const norm = (s: string) => s.replace(/\s+/g, ' ');

  it('bir oy ichida', () => {
    expect(formatDateRange(start, end, 'uz')).toBe('12–19-dekabr');
    expect(norm(formatDateRange(start, end, 'ru'))).toBe('12–19 декабря');
  });
  it('ikki oy oralig‘i', () => {
    expect(norm(formatDateRange('2026-11-28T19:00:00Z', '2026-12-05T18:59:59Z', 'uz'))).toBe(
      '29-noyabr – 5-dekabr',
    );
  });
  it('bir kun', () => {
    expect(formatDateRange(start, '2026-12-12T10:00:00Z', 'uz')).toBe('12-dekabr');
  });
  it('Intl oy nomlarisiz muhitda ham o‘zbekcha (Chrome "M12" bermasligi kerak)', () => {
    expect(formatDate('2026-01-05T10:00:00Z')).toBe('5-yanvar, 2026');
  });
  it('noto‘g‘ri sana — bo‘sh satr', () => {
    expect(formatDateRange('x', end)).toBe('');
  });
});
