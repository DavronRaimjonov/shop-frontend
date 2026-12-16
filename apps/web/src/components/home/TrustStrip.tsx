'use client';

import { useI18n, type MessageKey } from '@zavoddan/i18n';
import { Icon, type IconName } from '@zavoddan/ui';

const ITEMS: { icon: IconName; title: MessageKey; text: MessageKey }[] = [
  { icon: 'factory', title: 'shop.trust.directTitle', text: 'shop.trust.directText' },
  { icon: 'boxCheck', title: 'shop.trust.stockTitle', text: 'shop.trust.stockText' },
  { icon: 'shieldCheck', title: 'shop.trust.returnTitle', text: 'shop.trust.returnText' },
  { icon: 'card', title: 'shop.trust.payTitle', text: 'shop.trust.payText' },
];

export function TrustStrip() {
  const { t } = useI18n();
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3 p-0">
      {ITEMS.map((i) => (
        <li key={i.title} className="rounded-container bg-card flex items-center gap-3.5 p-[18px]">
          <span className="bg-accent-muted text-on-accent-muted flex size-11 shrink-0 items-center justify-center rounded-full">
            <Icon name={i.icon} />
          </span>
          <div>
            <div className="font-bold">{t(i.title)}</div>
            <div className="text-text-2 text-[13px]">{t(i.text)}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
