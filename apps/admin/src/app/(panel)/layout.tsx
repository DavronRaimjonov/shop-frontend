import { AdminShell } from '@/components/shell/AdminShell';

export default function PanelLayout({ children }: LayoutProps<'/'>) {
  return <AdminShell>{children}</AdminShell>;
}
