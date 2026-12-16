import { ShopShell } from '@/components/shell/ShopShell';

export default function ShopLayout({ children }: LayoutProps<'/'>) {
  return <ShopShell>{children}</ShopShell>;
}
