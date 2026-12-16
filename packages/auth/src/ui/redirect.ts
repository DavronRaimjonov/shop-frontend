/** `?next=` dan faqat o‘z saytimizdagi yo‘lni olamiz (open redirect'ga yo‘l qo‘ymaslik). */
export function nextPath(fallback = '/'): string {
  if (typeof window === 'undefined') return fallback;
  const next = new URLSearchParams(window.location.search).get('next');
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\')
    ? next
    : fallback;
}
