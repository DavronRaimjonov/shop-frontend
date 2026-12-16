'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

/*
 * Butun ilova uchun bitta «yuklanmoqda» holati. Bir nechta manba (til almashtirish, filtrlar)
 * bir vaqtda xabar berishi mumkin — hisoblagich 0 dan katta bo‘lsa bar ko‘rinadi.
 */
let pendingCount = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const progressStore = {
  begin: () => {
    pendingCount += 1;
    emit();
  },
  end: () => {
    pendingCount = Math.max(0, pendingCount - 1);
    emit();
  },
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => pendingCount > 0,
  getServer: () => false,
};

/** Komponent yuklanayotganini global barga bildiradi (masalan, useTransition'ning isPending'i). */
export function useReportProgress(active: boolean) {
  useEffect(() => {
    if (!active) return;
    progressStore.begin();
    return () => progressStore.end();
  }, [active]);
}

type Phase = 'idle' | 'loading' | 'done';

/** Har qadamda qolgan masofaning bir qismi qo‘shiladi — 90% ga yaqinlashgan sari sekinlashadi. */
const nextValue = (v: number) => Math.min(90, v + (90 - v) * 0.12);

/**
 * Sahifaning eng yuqorisidagi yuklanish chizig‘i: yuklanish davomida chapdan o‘ngga to‘lib boradi
 * (90% gacha, sekinlashib), tugagach 100% ga yetib, so‘ng yo‘qoladi.
 */
export function TopProgress({ label }: { label: string }) {
  const active = useSyncExternalStore(
    progressStore.subscribe,
    progressStore.get,
    progressStore.getServer,
  );
  const [phase, setPhase] = useState<Phase>('idle');
  const [value, setValue] = useState(0);

  // Boshlanish / tugash
  useEffect(() => {
    if (active) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tashqi ombordan holatni sinxronlash
      setPhase('loading');
      setValue((v) => Math.max(v, 15));
      return;
    }
    if (phase !== 'loading') return;
    setPhase('done');
    setValue(100);
  }, [active, phase]);

  // Yuklanish davomida asta-sekin to‘lib borish
  useEffect(() => {
    if (phase !== 'loading') return;
    const id = window.setInterval(() => setValue(nextValue), 200);
    return () => window.clearInterval(id);
  }, [phase]);

  // 100% ga yetgach — biroz turib yo‘qolish, keyin nolga qaytish
  useEffect(() => {
    if (phase !== 'done') return;
    const id = window.setTimeout(() => {
      setPhase('idle');
      setValue(0);
    }, 450);
    return () => window.clearTimeout(id);
  }, [phase]);

  if (phase === 'idle') return null;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={`pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] transition-opacity duration-300 ${
        phase === 'done' ? 'opacity-0 delay-200' : 'opacity-100'
      }`}
    >
      <div
        className="bg-accent h-full rounded-r-full shadow-[0_0_8px_var(--color-accent)] transition-[width] duration-200 ease-out motion-reduce:transition-none"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
