import { Logo, LogoMark } from '@zavoddan/ui';
import Link from 'next/link';
import { Suspense } from 'react';
import { routes } from '@/lib/links';
import { CatalogButton } from './CatalogButton';
import { CategoryNav } from './CategoryNav';
import { FactoryPriceLink } from './FactoryPriceLink';
import { HeaderActions } from './HeaderActions';
import { NavLabel } from './NavLabel';
import { SearchForm, SearchFormWithQuery } from './SearchForm';
import { SiteProgress } from './SiteProgress';

/**
 * Sayt sarlavhasi (dizayn: «Bosh sahifa»). Telefon va planshetda (<1024px) — belgi + qidiruv,
 * qolgan bo‘limlar pastki menyuda.
 */
export function SiteHeader() {
  return (
    <header className="border-border bg-card border-b">
      <SiteProgress />
      {/* Telefon */}
      <div className="flex items-center gap-2.5 px-3.5 py-3 md:px-6 lg:hidden">
        <Link href={routes.home} aria-label="zavoddan" className="rounded-element shrink-0">
          <LogoMark size={34} />
        </Link>
        <Suspense fallback={<SearchForm compact className="flex-1" />}>
          <SearchFormWithQuery compact className="flex-1" />
        </Suspense>
      </div>

      {/* Kompyuter */}
      <div className="mx-auto hidden max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-3 px-6 py-3.5 lg:flex">
        <Link href={routes.home} className="rounded-element mr-1" aria-label="zavoddan">
          <Logo size={40} />
        </Link>
        <CatalogButton />
        <Suspense fallback={<SearchForm className="min-w-[240px] flex-[1_1_340px]" />}>
          <SearchFormWithQuery className="min-w-[240px] flex-[1_1_340px]" />
        </Suspense>
        <HeaderActions />
      </div>
      <NavLabel>
        <Suspense fallback={<FactoryPriceLink />}>
          <CategoryNav />
        </Suspense>
      </NavLabel>
    </header>
  );
}
