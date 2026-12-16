'use client';

import { useI18n } from '@zavoddan/i18n';
import { FOCUS_RING } from '@zavoddan/ui';
import Link from 'next/link';
import { Fragment } from 'react';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t('listing.breadcrumb')} className="text-text-2 hidden text-[14px] md:block">
      <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
        {items.map((c, i) => (
          <Fragment key={i}>
            {i > 0 ? <li aria-hidden="true">/</li> : null}
            <li>
              {c.href ? (
                <Link href={c.href} className={`hover:text-text-1 ${FOCUS_RING}`}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-text-1 font-semibold">
                  {c.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
