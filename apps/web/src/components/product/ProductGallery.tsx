'use client';

import type { ApiImage } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { cx, FOCUS_RING, Icon } from '@zavoddan/ui';
import { useRef, useState, type ReactNode } from 'react';
import { ApiImg } from '@/components/ApiImg';

/**
 * Mahsulot rasmlari. Kompyuter: chapda kichik rasmlar, o‘ngda katta rasm.
 * Telefon: ekran kengligida surib ko‘riladigan rasmlar + nuqtalar.
 * `overlay` — rasm ustidagi belgilar (chegirma, saralangan).
 */
export function ProductGallery({
  images,
  alt,
  overlay,
}: {
  images: ApiImage[];
  alt: string;
  overlay?: ReactNode;
}) {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const current = images[active] ?? images[0];

  const onScroll = () => {
    const el = trackRef.current;
    if (el && el.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  if (images.length === 0) {
    return (
      <div className="rounded-container bg-surface text-text-3 relative flex aspect-square items-center justify-center">
        <Icon name="box" size={64} />
        {overlay}
      </div>
    );
  }

  return (
    <section aria-label={t('product.gallery')} className="min-w-0">
      {/* Telefon: surib ko‘rish */}
      <div className="relative -mx-3 -mt-3 md:hidden">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="bg-card flex h-[330px] snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div key={img.id} className="h-full w-full shrink-0 snap-start">
              <ApiImg
                image={img}
                sizes="100vw"
                alt={i === 0 ? alt : `${alt} — ${t('product.imageN', { n: i + 1 })}`}
                priority={i === 0}
                className="size-full object-cover"
              />
            </div>
          ))}
        </div>
        {overlay}
        {images.length > 1 ? (
          <div
            className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5"
            aria-hidden="true"
          >
            {images.map((img, i) => (
              <span
                key={img.id}
                className={cx(
                  'h-1.5 rounded-full',
                  i === active ? 'w-[18px] bg-white' : 'w-1.5 bg-white/60',
                )}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Planshet va kompyuter: kichik rasmlar + katta rasm */}
      <div className="hidden gap-3 md:flex">
        {images.length > 1 ? (
          <ul className="m-0 flex shrink-0 list-none flex-col gap-2 p-0">
            {images.map((img, i) => (
              <li key={img.id}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={t('product.imageN', { n: i + 1 })}
                  aria-current={i === active ? 'true' : undefined}
                  className={cx(
                    'rounded-element bg-surface block size-16 cursor-pointer overflow-hidden border-0 p-0',
                    i === active && 'shadow-[inset_0_0_0_2px_var(--color-accent)]',
                    FOCUS_RING,
                  )}
                >
                  <ApiImg
                    image={img}
                    sizes="64px"
                    className={cx(
                      'size-full object-cover',
                      i === active && 'rounded-element p-0.5',
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="relative min-w-0 flex-1">
          <div className="rounded-container bg-surface aspect-square overflow-hidden">
            {current ? (
              <ApiImg
                image={current}
                sizes="(min-width: 1280px) 520px, 45vw"
                alt={alt}
                priority
                className="size-full object-cover"
              />
            ) : null}
          </div>
          {overlay}
        </div>
      </div>
    </section>
  );
}
