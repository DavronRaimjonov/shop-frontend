'use client';

import { useI18n } from '@zavoddan/i18n';
import { Button, cx, FOCUS_RING, Icon } from '@zavoddan/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Select / textarea uchun Input bilan bir xil ko‘rinish. */
export const CONTROL =
  'rounded-element bg-card text-text-1 w-full border-0 px-3 text-[15px] shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)] disabled:opacity-60';
export const SELECT = cx(CONTROL, 'h-11 cursor-pointer');
export const TEXTAREA = cx(CONTROL, 'min-h-20 resize-y py-2.5');

export const TH =
  'border-border text-text-3 border-b px-3 py-2.5 text-left text-[12px] font-bold whitespace-nowrap';
export const TD = 'px-3 py-3';

export function PageHeader({
  title,
  sub,
  children,
}: {
  title: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="min-w-0">
        {/* Telefonda sahifa nomi yuqori panelda (dizayn: MAdmin*) */}
        <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] max-md:sr-only md:text-[28px]">
          {title}
        </h1>
        {sub ? <div className="text-text-2 text-[14px]">{sub}</div> : null}
      </div>
      {children ? (
        <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}

/** Dizayndagi kulrang fonli tab qatori. */
export function TabBar<V extends string>({
  value,
  onChange,
  tabs,
  label,
}: {
  value: V;
  onChange: (v: V) => void;
  tabs: { value: V; label: ReactNode }[];
  label?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="-mx-3 flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 md:mx-0 md:inline-flex md:flex-wrap md:self-start md:rounded-full md:bg-[#E4E7E1] md:p-1"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cx(
            'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 text-[14px] font-semibold whitespace-nowrap',
            value === tab.value ? 'bg-card text-text-1 shadow-low' : 'text-text-2 bg-transparent',
            FOCUS_RING,
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/** Qidiruv: yozish to‘xtagach 350 ms da onSearch. */
export function SearchBox({
  placeholder,
  onSearch,
  initial = '',
}: {
  placeholder: string;
  onSearch: (q: string) => void;
  initial?: string;
}) {
  const [v, setV] = useState(initial);
  const cb = useRef(onSearch);
  useEffect(() => {
    cb.current = onSearch;
  });
  useEffect(() => {
    const id = setTimeout(() => cb.current(v.trim()), 350);
    return () => clearTimeout(id);
  }, [v]);
  return (
    <label className="bg-card flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full px-3.5 shadow-[inset_0_0_0_1px_var(--color-border-emph)] focus-within:shadow-[inset_0_0_0_2px_var(--color-accent)] sm:max-w-[320px] sm:min-w-[260px]">
      <Icon name="search" size={16} className="text-text-3 shrink-0" />
      <input
        type="search"
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="placeholder:text-text-3 h-full min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none"
      />
    </label>
  );
}

export function Pager({
  page,
  total,
  limit,
  onPage,
}: {
  page: number;
  total: number;
  limit: number;
  onPage: (p: number) => void;
}) {
  const { t } = useI18n();
  if (total <= limit) return null;
  return (
    <div className="border-border flex items-center justify-center gap-2 border-t py-3">
      <Button size="sm" variant="outline" disabled={page === 1} onClick={() => onPage(page - 1)}>
        {t('ad.prev')}
      </Button>
      <span className="text-text-2 text-[13px] tabular-nums">
        {page} / {Math.ceil(total / limit)}
      </span>
      <Button
        size="sm"
        variant="outline"
        disabled={page * limit >= total}
        onClick={() => onPage(page + 1)}
      >
        {t('ad.next')}
      </Button>
    </div>
  );
}

/** Tabiiy <dialog>: ochilganda showModal, Esc/× → onClose. */
export function Modal({
  open,
  onClose,
  title,
  children,
  width = 560,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: number;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      style={{ width: `min(${width}px, 94vw)` }}
      className="rounded-page bg-card text-text-1 m-auto max-h-[92dvh] border-0 p-0 backdrop:bg-black/40"
    >
      {open ? (
        <div className="flex flex-col gap-4 p-5 md:p-6">
          <div className="flex items-center gap-3">
            <h2 className="m-0 flex-1 text-[20px] font-extrabold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('ad.close')}
              className={cx(
                'bg-surface inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-0 text-[20px]',
                FOCUS_RING,
              )}
            >
              ×
            </button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}

/** Yoqish/o‘chirish tugmasi (role=switch). */
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors disabled:cursor-default disabled:opacity-60',
        checked ? 'bg-accent' : 'bg-border-emph',
        FOCUS_RING,
      )}
    >
      <span
        className={cx(
          'bg-card shadow-low block size-6 rounded-full transition-transform',
          checked && 'translate-x-5',
        )}
      />
    </button>
  );
}

/** Qatorni tanlash tugmasi (jadvaldagi raqam / nom). */
export function RowButton({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cx(
        'text-accent cursor-pointer border-0 bg-transparent p-0 text-left font-bold underline-offset-2 hover:underline',
        FOCUS_RING,
      )}
    >
      {children}
    </button>
  );
}
