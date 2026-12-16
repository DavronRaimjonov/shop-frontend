import { Localized } from '@/components/Localized';
import { getCategories } from '@/lib/catalog';
import { routes } from '@/lib/links';
import { connection } from 'next/server';
import Link from 'next/link';
import { FactoryPriceLink } from './FactoryPriceLink';

/** Header ostidagi kategoriyalar qatori (faqat kompyuter/planshet). */
export async function CategoryNav() {
  await connection();
  const categories = await getCategories().catch(() => []);
  return (
    <>
      <FactoryPriceLink />
      {categories.map((c) => (
        <Link
          key={c.id}
          href={routes.category(c.slug)}
          className="text-text-2 hover:text-text-1 inline-flex h-11 shrink-0 items-center text-[14px] font-semibold whitespace-nowrap"
        >
          <Localized uz={c.nameUz} ru={c.nameRu} />
        </Link>
      ))}
    </>
  );
}
