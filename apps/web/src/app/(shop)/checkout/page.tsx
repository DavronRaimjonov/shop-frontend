import type { Metadata } from 'next';
import { CheckoutPage } from '@/components/checkout/CheckoutView';

export const metadata: Metadata = {
  title: 'Rasmiylashtirish — Zavoddan',
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-3 pt-3 pb-28 md:px-6 md:pt-6 md:pb-24 lg:pb-12">
      <CheckoutPage />
    </main>
  );
}
