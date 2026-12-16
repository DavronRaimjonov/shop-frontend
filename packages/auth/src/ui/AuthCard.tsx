import { Badge, Card } from '@zavoddan/ui';
import type { ReactNode } from 'react';

/** Login bosqichi kartasi (dizayn: «Kirish (SMS kod)» doskasi). */
export function AuthCard({
  step,
  title,
  description,
  children,
}: {
  step?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card variant="section" className="flex w-full max-w-[440px] flex-col gap-4 p-6 sm:p-9">
      {step ? (
        <Badge color="green" className="self-start">
          {step}
        </Badge>
      ) : null}
      <h1 className="m-0 text-[28px] leading-tight font-extrabold tracking-[-0.02em]">{title}</h1>
      {description ? <p className="text-text-2 m-0">{description}</p> : null}
      {children}
    </Card>
  );
}

export function AuthMain({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-start justify-center px-4 py-10 sm:px-6">
      {children}
    </main>
  );
}
