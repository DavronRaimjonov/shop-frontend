'use client';

import type { Banner } from '@zavoddan/api';
import { useI18n } from '@zavoddan/i18n';
import { Skeleton } from '@zavoddan/ui';
import { formatDateRange } from '@zavoddan/utils';
import { largestImageUrl } from '@/components/ApiImg';
import { BannerLink } from './BannerLink';
import { HeroCarousel } from './HeroCarousel';

/** Yon bannerlar uchun bitta neytral to‘q fon (dizaynda har biriga alohida tus bor edi — ma'lumotda rang yo‘q). */
const SIDE_GRADIENT = 'linear-gradient(90deg, #1B211CF0 0%, #1B211CB3 55%, #1B211C20 100%)';

/** Chegirma belgisi: oq matn #D93025 ustida — kontrast 4.5:1 dan yuqori. */
const DISCOUNT_BADGE =
  'inline-flex h-[22px] items-center rounded-full bg-[#D93025] px-2 text-[12px] font-extrabold text-white';

/*
 * Telefonda yon bannerlar swiper bilan bir konteynerda: ikkitasi yonma-yon teng kenglikda,
 * ko‘p bo‘lsa yonga suriladi (dizaynda ekran chetigacha chiqqan edi — so‘rov bo‘yicha o‘zgartirildi).
 */
export function HomeBanners({ hero, side }: { hero: Banner[]; side: Banner[] }) {
  const { lang } = useI18n();
  if (hero.length === 0 && side.length === 0) return null;

  return (
    <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:gap-4">
      <HeroCarousel banners={hero} />

      {side.length > 0 ? (
        <div className="grid snap-x snap-mandatory [scrollbar-width:none] auto-cols-[calc(50%-4px)] grid-flow-col gap-2 overflow-x-auto md:flex-[1_1_300px] md:snap-none md:auto-cols-auto md:grid-flow-row md:grid-cols-2 md:gap-4 md:overflow-visible lg:flex lg:flex-col [&::-webkit-scrollbar]:hidden">
          {side.map((b) => (
            <BannerLink
              key={b.id}
              banner={b}
              className="rounded-container bg-brand-ink md:rounded-page flex h-[104px] min-w-0 snap-start flex-col justify-between gap-2.5 overflow-hidden bg-cover bg-center p-3.5 text-white md:h-auto md:min-h-[162px] md:flex-1 md:px-6 md:py-[22px]"
              style={{
                backgroundImage: b.image
                  ? `${SIDE_GRADIENT}, url("${largestImageUrl(b.image)}")`
                  : undefined,
              }}
            >
              <div className="flex flex-wrap gap-1.5">
                {b.badge ? <span className={DISCOUNT_BADGE}>{b.badge}</span> : null}
                {b.startsAt && b.endsAt ? (
                  <span className="hidden h-[22px] items-center rounded-full bg-white/20 px-2 text-[12px] font-bold text-white md:inline-flex">
                    {formatDateRange(b.startsAt, b.endsAt, lang)}
                  </span>
                ) : null}
              </div>
              <div>
                <div className="line-clamp-2 max-w-[240px] text-[15px] leading-[1.15] font-extrabold md:line-clamp-none md:text-[22px]">
                  {b.title}
                </div>
                {b.subtitle ? (
                  <div className="mt-1 hidden max-w-[250px] text-[14px] text-white/85 md:block">
                    {b.subtitle}
                  </div>
                ) : null}
              </div>
            </BannerLink>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function HomeBannersSkeleton() {
  return (
    <div className="flex flex-col gap-2.5 md:flex-row md:gap-4" aria-hidden="true">
      <Skeleton className="rounded-container md:rounded-page h-[168px] md:h-[340px] md:flex-[2]" />
      <div className="hidden flex-1 flex-col gap-4 md:flex">
        <Skeleton className="rounded-page flex-1" />
        <Skeleton className="rounded-page flex-1" />
      </div>
    </div>
  );
}
