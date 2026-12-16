import { describe, expect, it } from 'vitest';
import { formatLocalPhoneInput, formatPhone, normalizePhone } from './phone';

describe('normalizePhone', () => {
  it.each([
    ['+998901234567', '+998901234567'],
    ['998901234567', '+998901234567'],
    ['901234567', '+998901234567'],
    ['+998 90 123-45-67', '+998901234567'],
    ['(90) 123 45 67', '+998901234567'],
  ])('%s → %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each(['', '12345', '+7 900 123 45 67', '99890123456', '9989012345678'])(
    'noto‘g‘ri: %s',
    (input) => {
      expect(normalizePhone(input)).toBeNull();
    },
  );
});

describe('formatPhone', () => {
  it('chiroyli ko‘rinish', () => {
    expect(formatPhone('+998901234567')).toBe('+998 90 123-45-67');
    expect(formatPhone('901234567')).toBe('+998 90 123-45-67');
  });
  it('tanilmasa o‘zgarmaydi', () => {
    expect(formatPhone('abc')).toBe('abc');
  });
});

describe('formatLocalPhoneInput', () => {
  it('yozilish jarayonida', () => {
    expect(formatLocalPhoneInput('9')).toBe('9');
    expect(formatLocalPhoneInput('901')).toBe('90 1');
    expect(formatLocalPhoneInput('9012345')).toBe('90 123 45');
    expect(formatLocalPhoneInput('901234567')).toBe('90 123 45 67');
  });
  it('ortiqchasini kesadi va 998 ni olib tashlaydi', () => {
    expect(formatLocalPhoneInput('90123456789')).toBe('90 123 45 67');
    expect(formatLocalPhoneInput('+998 90 123 45 67')).toBe('90 123 45 67');
  });
});
