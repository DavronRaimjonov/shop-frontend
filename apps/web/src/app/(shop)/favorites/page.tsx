import type { Metadata } from 'next';
import { AccountShell } from '@/components/account/AccountShell';
import { FavoritesView } from '@/components/account/FavoritesView';

export const metadata: Metadata = { title: 'Saralanganlar — Zavoddan', robots: { index: false } };

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col px-3 pt-3 pb-24 md:px-6 md:pt-6 lg:pb-6">
      <AccountShell>
        <FavoritesView />
      </AccountShell>
    </main>
  );
}
