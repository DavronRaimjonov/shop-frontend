'use client';

import { useI18n } from '@zavoddan/i18n';
import { cx, FOCUS_RING, HIT_AREA } from '@zavoddan/ui';
import { useEffect, useRef, type ReactNode } from 'react';

/** Telefonda filtrlar — pastdan chiqadigan modal (native <dialog>: fokus va Esc o‘zi ishlaydi). */
export function FiltersDialog({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={t('listing.filters')}
      className="rounded-t-page bg-card m-0 mt-auto max-h-[85dvh] w-full max-w-none border-0 p-5 backdrop:bg-black/40 md:hidden"
    >
      <div className="flex items-center pb-2">
        <h2 className="m-0 text-[18px] font-extrabold">{t('listing.filters')}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('listing.close')}
          className={cx(
            'bg-surface ml-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-0 text-[20px]',
            HIT_AREA,
            FOCUS_RING,
          )}
        >
          ×
        </button>
      </div>
      {open ? children : null}
    </dialog>
  );
}
