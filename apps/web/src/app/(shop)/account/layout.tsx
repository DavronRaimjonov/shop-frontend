import { AccountShell } from '@/components/account/AccountShell';

export default function AccountLayout({ children }: LayoutProps<'/account'>) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col px-3 pt-3 pb-24 md:px-6 md:pt-6 lg:pb-6">
      <AccountShell>{children}</AccountShell>
    </main>
  );
}
