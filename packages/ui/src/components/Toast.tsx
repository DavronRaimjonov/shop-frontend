'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cx } from '../cx';

export type ToastTone = 'dark' | 'error' | 'success';

export interface ToastOptions {
  message: ReactNode;
  tone?: ToastTone;
  /** Masalan: «Savat» havolasi. */
  action?: ReactNode;
  durationMs?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

const TONES: Record<ToastTone, string> = {
  dark: 'bg-[#1B2420] text-white',
  error: 'bg-error-muted text-on-error-muted font-semibold',
  success: 'bg-accent-muted text-on-accent-muted font-semibold',
};

const ToastContext = createContext<((t: ToastOptions) => void) | null>(null);

/** Qisqa xabarlar (dizayn: «Qisqa xabarlar (toast)»). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const show = useCallback((t: ToastOptions) => {
    const id = nextId.current++;
    setItems((prev) => [...prev.slice(-2), { ...t, id }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6"
      >
        {items.map((item) => (
          <ToastView key={item.id} item={item} onDone={() => dismiss(item.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastView({ item, onDone }: { item: ToastItem; onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, item.durationMs ?? 3500);
    return () => window.clearTimeout(id);
  }, [item.durationMs, onDone]);

  return (
    <div
      role={item.tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'rounded-container shadow-med pointer-events-auto flex max-w-[420px] items-center gap-3 px-4 py-3 text-[14px]',
        TONES[item.tone ?? 'dark'],
      )}
    >
      <span>{item.message}</span>
      {item.action ? <span className="ml-3 shrink-0">{item.action}</span> : null}
    </div>
  );
}

export function useToast(): (t: ToastOptions) => void {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast() ToastProvider ichida ishlatilishi kerak');
  return ctx;
}
