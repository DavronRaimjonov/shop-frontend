'use client';

import { useI18n, type MessageKey } from '@zavoddan/i18n';
import Link from 'next/link';

const COLUMNS: { title: MessageKey; links: { href: string; label: MessageKey }[] }[] = [
  {
    title: 'shop.footer.buyers',
    links: [
      { href: '/help/how-to-order', label: 'shop.footer.howToOrder' },
      { href: '/help/payment', label: 'shop.footer.payment' },
      { href: '/help/returns', label: 'shop.footer.returns' },
    ],
  },
  {
    title: 'shop.footer.factories',
    links: [
      { href: '/for-factories', label: 'shop.footer.becomePartner' },
      { href: '/for-factories/terms', label: 'shop.footer.terms' },
    ],
  },
  {
    title: 'shop.footer.contact',
    links: [
      { href: '/help/telegram', label: 'shop.footer.telegramBot' },
      { href: '/help', label: 'shop.footer.help' },
    ],
  },
];

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="bg-card mt-4 pb-24 lg:pb-0">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6 px-6 py-9">
        <div className="flex flex-col gap-2">
          <strong className="text-[20px] font-extrabold tracking-[-0.03em]">zavoddan</strong>
          <span className="text-text-2 text-[14px]">{t('shop.footer.tagline')}</span>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title} className="flex flex-col gap-2">
            <strong>{t(col.title)}</strong>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className="text-text-1 hover:text-accent">
                {t(l.label)}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </footer>
  );
}
