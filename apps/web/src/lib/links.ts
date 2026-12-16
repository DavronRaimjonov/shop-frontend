import type { BannerLink } from '@zavoddan/api';

/** Sayt yo‘llari — bir joyda. */
export const routes = {
  home: '/',
  catalog: '/catalog',
  category: (slug: string) => `/catalog/${encodeURIComponent(slug)}`,
  product: (slug: string) => `/product/${encodeURIComponent(slug)}`,
  factory: (slug: string) => `/factory/${encodeURIComponent(slug)}`,
  search: '/search',
  cart: '/cart',
  favorites: '/favorites',
  account: '/account',
  login: '/login',
} as const;

/** Banner havolasi (5.1): category → /catalog/{value}, url → value. */
export function bannerHref(link: BannerLink): string {
  switch (link.type) {
    case 'category':
      return routes.category(link.value);
    case 'factory':
      return routes.factory(link.value);
    case 'product':
      return routes.product(link.value);
    case 'url':
      return link.value;
  }
}

export const isExternal = (href: string) => /^https?:\/\//i.test(href);
