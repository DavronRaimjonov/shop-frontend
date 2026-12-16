import { describe, expect, it } from 'vitest';
import { formatMoney, NBSP } from './money';

const s = (text: string) => text.replaceAll(' ', NBSP);

describe('formatMoney', () => {
  it('tiyinni so‘mga aylantirib, guruhlab yozadi', () => {
    expect(formatMoney(1_850_000)).toBe(s("18 500 so'm"));
  });
  it('katta summalar', () => {
    expect(formatMoney(123_456_789_00)).toBe(s("123 456 789 so'm"));
  });
  it('kichik summalar va nol', () => {
    expect(formatMoney(0)).toBe(s("0 so'm"));
    expect(formatMoney(99_900)).toBe(s("999 so'm"));
  });
  it('tiyinni yaxlitlaydi', () => {
    expect(formatMoney(1_850_049)).toBe(s("18 500 so'm"));
    expect(formatMoney(1_850_050)).toBe(s("18 501 so'm"));
  });
  it('manfiy summa', () => {
    expect(formatMoney(-250_000)).toBe(s("-2 500 so'm"));
  });
  it('ruscha valyuta', () => {
    expect(formatMoney(1_850_000, { lang: 'ru' })).toBe(s('18 500 сум'));
  });
  it('valyutasiz', () => {
    expect(formatMoney(2_100_000, { currency: false })).toBe(s('21 000'));
  });
});
