'use client';

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { cx } from '../cx';

export interface OtpInputProps {
  /** Kod uzunligi (SMS kod — 4). */
  length: 4 | 6;
  value: string;
  onChange: (value: string) => void;
  /** Barcha raqamlar kiritilganda chaqiriladi. */
  onComplete?: (value: string) => void;
  /** Guruh nomi (ekran o‘quvchilar uchun), masalan "SMS kod". */
  label: string;
  /** Har bir katak nomi: n → "1-raqam". */
  digitLabel: (n: number) => string;
  disabled?: boolean;
  invalid?: boolean;
  /** Mount bo‘lganda birinchi katakka fokus (kod bosqichiga o‘tilganda). */
  focusOnMount?: boolean;
  describedBy?: string;
}

export function OtpInput({
  length,
  value,
  onChange,
  onComplete,
  label,
  digitLabel,
  disabled,
  invalid,
  focusOnMount,
  describedBy,
}: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const groupRef = useRef<HTMLDivElement>(null);

  // Kod tozalansa (masalan, noto‘g‘ri kod) va fokus shu guruhda bo‘lsa — birinchi katakka qaytamiz.
  useEffect(() => {
    if (value === '' && groupRef.current?.contains(document.activeElement)) {
      refs.current[0]?.focus();
    }
  }, [value]);

  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const commit = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
  };

  const setDigit = (i: number, digit: string) => {
    const arr = digits.slice();
    arr[i] = digit;
    // Bo‘sh joylar qolmasligi uchun chapdan zich yig‘amiz.
    commit(arr.join(''));
  };

  const handleInput = (i: number, raw: string) => {
    const only = raw.replace(/\D/g, '');
    if (!only) return;
    if (only.length > 1) {
      // Avtoto‘ldirish yoki bir nechta raqam kiritildi.
      commit((value.slice(0, i) + only).slice(0, length));
      focus(i + only.length);
      return;
    }
    setDigit(i, only);
    focus(i + 1);
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (disabled) return;
      e.preventDefault();
      if (digits[i]) {
        commit(value.slice(0, i) + value.slice(i + 1));
      } else if (i > 0) {
        commit(value.slice(0, i - 1) + value.slice(i));
        focus(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    e.preventDefault();
    commit(pasted);
    focus(pasted.length);
  };

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
      className="flex gap-2"
    >
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          // Faqat birinchi katakka avtofokus va SMS avtoto‘ldirish.
          // eslint-disable-next-line jsx-a11y/no-autofocus -- kod bosqichiga o‘tganda kutilgan xatti-harakat
          autoFocus={focusOnMount && i === 0}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={length}
          // disabled fokusni yo‘qotadi; tekshiruv paytida faqat o‘qish uchun.
          readOnly={disabled}
          aria-disabled={disabled || undefined}
          aria-label={digitLabel(i + 1)}
          aria-invalid={invalid || undefined}
          className={cx(
            'rounded-element text-text-1 h-[60px] w-full max-w-[52px] min-w-0 flex-1 border-0 text-center text-[24px] font-extrabold transition-shadow outline-none',
            'bg-surface shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
            'focus:bg-card focus:shadow-[inset_0_0_0_2px_var(--color-accent)]',
            invalid && 'shadow-[inset_0_0_0_2px_var(--color-on-error-muted)]',
            disabled && 'opacity-50',
          )}
        />
      ))}
    </div>
  );
}
