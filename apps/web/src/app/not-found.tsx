import { NotFoundState } from '@/components/NotFoundState';
import { ShopShell } from '@/components/shell/ShopShell';

/** Hech qaysi yo‘lga mos kelmagan URL — qobiq bilan birga. */
export default function NotFound() {
  return (
    <ShopShell>
      <NotFoundState />
    </ShopShell>
  );
}
