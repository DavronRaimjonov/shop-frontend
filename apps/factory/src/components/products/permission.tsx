'use client';

import { requestProductPermission } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Button, buttonClasses, StateCard, useReportProgress, useToast } from '@zavoddan/ui';
import { formatDate } from '@zavoddan/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';

/** `GET /me` → `roles.factory` dan mahsulot kiritish ruxsati (3.6). */
export function useProductPermission() {
  const { me } = useAuth();
  const factory = me?.roles.factory;
  return {
    canSubmit: factory?.canSubmitProducts ?? false,
    requestedAt: factory?.permissionRequestedAt ?? null,
  };
}

function useRequestPermission() {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: () => requestProductPermission(api),
    onSuccess: () => {
      toast({ message: t('fp.permissionSent'), tone: 'success' });
      // permissionRequestedAt yangilansin.
      void queryClient.invalidateQueries({ queryKey: ['me'] });
    },
    onError: (e) => toast({ message: errorText(e, t), tone: 'error' }),
  });
  useReportProgress(m.isPending);
  return m;
}

/** «Mahsulot qo‘shish» — ruxsat yo‘q bo‘lsa «Ruxsat so‘rash», so‘rov yuborilgan bo‘lsa o‘chiq. */
export function AddProductButton({ className }: { className?: string }) {
  const { t, lang } = useI18n();
  const { canSubmit, requestedAt } = useProductPermission();
  const request = useRequestPermission();

  if (canSubmit) {
    return (
      <Link href="/products/new" className={buttonClasses({ className })}>
        {t('fp.addProduct')}
      </Link>
    );
  }
  if (requestedAt) {
    return (
      <Button variant="outline" disabled className={className}>
        {t('fp.permissionRequested', { date: formatDate(requestedAt, lang) })}
      </Button>
    );
  }
  return (
    <Button
      variant="secondary"
      className={className}
      loading={request.isPending}
      onClick={() => request.mutate()}
    >
      {t('fp.permissionRequest')}
    </Button>
  );
}

/** Yangi mahsulot sahifasi: ruxsat yo‘q bo‘lsa — forma o‘rniga. */
export function PermissionRequestCard() {
  const { t, lang } = useI18n();
  const { requestedAt } = useProductPermission();
  const request = useRequestPermission();
  return (
    <StateCard
      icon="alert"
      tone="warning"
      title={t('fp.permissionTitle')}
      description={
        requestedAt
          ? t('fp.permissionRequested', { date: formatDate(requestedAt, lang) })
          : t('fp.permissionText')
      }
      actions={
        requestedAt ? undefined : (
          <Button loading={request.isPending} onClick={() => request.mutate()}>
            {t('fp.permissionRequest')}
          </Button>
        )
      }
    />
  );
}
