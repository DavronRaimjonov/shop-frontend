import type { Metadata } from 'next';
import { CartView } from '@/components/cart/CartView';

export const metadata: Metadata = { title: 'Savat — Zavoddan', robots: { index: false } };

/** Savat — foydalanuvchiga xos (mehmon: X-Cart-Token), shuning uchun to‘liq brauzerda. */
export default function CartPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-3 pt-3 pb-40 md:gap-6 md:px-6 md:pt-6 md:pb-24 lg:pb-12">
      <CartView />
    </main>
  );
}
