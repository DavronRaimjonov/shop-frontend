/** Backend rasm obyekti (4-bo‘lim) — ui paketi api'ga bog‘lanmasligi uchun tuzilma bo‘yicha. */
export interface ImageLike {
  url: string;
  sizes: Partial<Record<'320' | '640' | '1280', string>> | null;
}

/**
 * Backend tayyorlagan WebP o‘lchamlari (320/640/1280) bilan rasm.
 * next/image ishlatilmaydi: rasmlar allaqachon optimallashtirilgan, qayta ishlash ortiqcha.
 */
export function ApiImg({
  image,
  sizes,
  alt = '',
  className,
  priority = false,
}: {
  image: ImageLike;
  sizes: string;
  alt?: string;
  className?: string;
  priority?: boolean;
}) {
  const s = image.sizes ?? {};
  const srcSet = (['320', '640', '1280'] as const)
    .filter((w) => s[w])
    .map((w) => `${s[w]} ${w}w`)
    .join(', ');
  return (
    <img
      src={s['640'] ?? image.url}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  );
}

/** CSS fon uchun eng katta tayyor o‘lcham. */
export const largestImageUrl = (image: ImageLike) =>
  image.sizes?.['1280'] ?? image.sizes?.['640'] ?? image.url;
