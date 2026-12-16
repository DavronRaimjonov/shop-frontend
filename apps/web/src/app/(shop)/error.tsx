'use client';

import { useI18n } from '@zavoddan/i18n';
import { Button, StateCard } from '@zavoddan/ui';
import { useEffect, useState } from 'react';

/** Sahifa ma'lumotini yuklab bo‘lmadi (dizayn: «Internet yo‘q» holati). */
export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useI18n();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    console.error(error);
    // Server xatosi brauzerga umumiy xabar bilan keladi — internet yo‘qligini faqat brauzer biladi.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- brauzer holatini bir marta o‘qish
    setOffline(!navigator.onLine);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-start justify-center px-3 py-10 md:px-6">
      <StateCard
        className="w-full max-w-[480px]"
        icon={offline ? 'wifiOff' : 'alert'}
        tone={offline ? 'warning' : 'error'}
        title={offline ? t('shop.states.offlineTitle') : t('shop.states.errorTitle')}
        description={offline ? t('shop.states.offlineText') : t('shop.states.errorText')}
        actions={<Button onClick={() => retry()}>{t('shop.states.reload')}</Button>}
        headingLevel={1}
      />
    </main>
  );
}
