'use client';

import type { Banner } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { buttonClasses, cx, FOCUS_RING, HIT_EXPAND, Icon } from '@zavoddan/ui';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ApiImg } from '@/components/ApiImg';
import { BannerLink } from './BannerLink';

const AUTOPLAY_MS = 6000;

/** Hero: telefonda pastdan, kompyuterda chapdan to‘q yashil qatlam (matn o‘qilishi uchun). */
const HERO_OVERLAY =
  'bg-[linear-gradient(0deg,#0B3A22F2_0%,#0B3A22B3_55%,#0B3A2233_100%)] md:bg-[linear-gradient(90deg,#0B3A22F2_0%,#0B3A22CC_45%,#0B3A2233_100%)]';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(reducedMotionQuery);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );

const roundBtn = cx(
  'absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/90 text-text-1 shadow-med hover:bg-white md:inline-flex',
  HIT_EXPAND,
  FOCUS_RING,
);

/**
 * Hero karuseli: admin qo‘shgan barcha `home_hero` bannerlari (soni cheklanmagan).
 * Surish (scroll-snap), ‹ › tugmalari, nuqtalar, avtomatik almashish (to‘xtatish tugmasi bilan).
 */
export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false); // foydalanuvchi to‘xtatgan
  const [hovering, setHovering] = useState(false); // sichqoncha/fokus ustida
  const reducedMotion = useReducedMotion();
  const count = banners.length;
  const multiple = count > 1;
  const autoplay = multiple && !paused && !hovering && !reducedMotion;

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const target = (i + count) % count;
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [count, reducedMotion],
  );

  // Joriy slayd — aylantirish holatidan (surish ham, tugmalar ham shu yerdan o‘tadi).
  const onScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') goTo(index + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [autoplay, goTo, index]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('shop.carousel.label')}
      className="rounded-container md:rounded-page relative min-h-[168px] overflow-hidden md:min-h-[340px] md:flex-[2_1_560px]"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovering(false);
      }}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        aria-live={autoplay ? 'off' : 'polite'}
        className="flex h-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((b, i) => (
          <div
            key={`${b.id}-${i}`}
            role="group"
            aria-roledescription="slide"
            aria-label={t('shop.carousel.slide', { n: i + 1, total: count })}
            aria-hidden={i !== index ? true : undefined}
            inert={i !== index}
            className="bg-accent relative flex min-h-[168px] w-full shrink-0 snap-start flex-col justify-end gap-1.5 p-[18px] text-white md:min-h-[340px] md:justify-center md:gap-4 md:p-10 md:px-16"
          >
            {b.image ? (
              <ApiImg
                image={b.image}
                sizes="(min-width: 768px) 66vw, 100vw"
                priority={i === 0}
                className="absolute inset-0 size-full object-cover"
              />
            ) : null}
            <span className={cx('absolute inset-0', HERO_OVERLAY)} aria-hidden="true" />
            {b.badge ? (
              <span className="bg-brand-yellow text-brand-ink relative inline-flex h-[22px] items-center self-start rounded-full px-2 text-[12px] font-bold">
                {b.badge}
              </span>
            ) : null}
            {/* Sahifada bitta h1 — birinchi slayd */}
            {i === 0 ? (
              <h1 className="relative m-0 max-w-[520px] text-[24px] leading-[1.1] font-extrabold tracking-[-0.02em] md:text-[44px]">
                {b.title}
              </h1>
            ) : (
              <h2 className="relative m-0 max-w-[520px] text-[24px] leading-[1.1] font-extrabold tracking-[-0.02em] md:text-[44px]">
                {b.title}
              </h2>
            )}
            {b.subtitle ? (
              <p className="text-accent-muted relative m-0 max-w-[460px] text-[13px] md:text-[17px]">
                {b.subtitle}
              </p>
            ) : null}
            <BannerLink
              banner={b}
              className={cx(
                buttonClasses({ size: 'lg' }),
                'bg-brand-yellow text-brand-ink relative mt-1 self-start hover:bg-[#E5A800]',
              )}
            >
              {t('shop.startShopping')}
            </BannerLink>
          </div>
        ))}
      </div>

      {multiple ? (
        <>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label={t('shop.carousel.prev')}
            className={cx(roundBtn, 'left-3')}
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label={t('shop.carousel.next')}
            className={cx(roundBtn, 'right-3')}
          >
            <Icon name="chevronRight" size={20} />
          </button>
          <div className="absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-full bg-black/30 px-1.5 py-1 md:right-auto md:left-1/2 md:-translate-x-1/2">
            {banners.map((b, i) => (
              <button
                key={`dot-${b.id}-${i}`}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t('shop.carousel.goTo', { n: i + 1 })}
                aria-current={i === index ? 'true' : undefined}
                className={cx(
                  'flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0',
                  HIT_EXPAND,
                  'relative',
                  FOCUS_RING,
                )}
              >
                <span
                  className={cx(
                    'block h-2 rounded-full transition-all',
                    i === index ? 'w-5 bg-white' : 'w-2 bg-white/60',
                  )}
                />
              </button>
            ))}
            {reducedMotion ? null : (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? t('shop.carousel.play') : t('shop.carousel.pause')}
                className={cx(
                  'relative flex size-6 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-white',
                  HIT_EXPAND,
                  FOCUS_RING,
                )}
              >
                <Icon name={paused ? 'play' : 'pause'} size={14} />
              </button>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}
