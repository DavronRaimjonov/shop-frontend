import { PanelShell } from '@/components/shell/PanelShell';

export default function PanelLayout({ children }: LayoutProps<'/'>) {
  return <PanelShell>{children}</PanelShell>;
}
