import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { TabBar, TabBarView } from './TabBar';

/** Xaridor sayti qobig‘i: header, kontent, footer, telefonda pastki menyu. */
export function ShopShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
      <Suspense fallback={<TabBarView pathname={null} />}>
        <TabBar />
      </Suspense>
    </>
  );
}
