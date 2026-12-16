'use client';

import {
  getPricingSettings,
  isApiError,
  updatePricingSettings,
  type PricingSettings,
  type PriceProblem,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Alert,
  Button,
  FormField,
  Input,
  Skeleton,
  useReportProgress,
  useToast,
} from '@zavoddan/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { digits, groupSom, parsePercent, tiyinToField } from '@/lib/money';

const KEY = ['pricing-settings'];

/** GET /admin/settings/pricing (7.4.1) — chegaralar xato matnlari va izohlar uchun ham ishlatiladi. */
export function usePricingSettings() {
  const { api } = useAuth();
  return useQuery({
    queryKey: KEY,
    queryFn: () => getPricingSettings(api),
    staleTime: 5 * 60_000,
  });
}

/** Narx muammosi matni: chegaralar ma’lum bo‘lsa — raqamlar bilan. */
export function usePriceProblemText() {
  const { t } = useI18n();
  const { data: s } = usePricingSettings();
  return (p: PriceProblem) =>
    s && p === 'markup_out_of_range'
      ? t('ad.problemsDetail.markup_out_of_range', { min: s.markupMin, max: s.markupMax })
      : s && p === 'below_market_gap'
        ? t('ad.problemsDetail.below_market_gap', { gap: s.marketGapMin })
        : t(`ad.problems.${p}`);
}

/** «Ruxsat etilgan oraliq: 8–40%» — ustama maydonlari izohi. */
export function useMarkupRangeHint(): string | null {
  const { t } = useI18n();
  const { data: s } = usePricingSettings();
  return s ? t('ad.markupRange', { min: s.markupMin, max: s.markupMax }) : null;
}

/** Sozlamalar → narx chegaralari. Tahrirlash faqat super_admin uchun. */
export function PricingLimitsCard() {
  const { t } = useI18n();
  const { me } = useAuth();
  const q = usePricingSettings();
  const editable = me?.roles.staff?.role === 'super_admin';

  return (
    <section className="rounded-page bg-card flex min-w-0 flex-[1_1_360px] flex-col gap-3 p-5 md:p-6">
      <h2 className="m-0 text-[20px] font-extrabold">{t('ad.protectTitle')}</h2>
      {q.isPending ? (
        <Skeleton className="h-48" />
      ) : q.isError ? (
        <Alert>{errorText(q.error, t)}</Alert>
      ) : (
        <PricingForm key={JSON.stringify(q.data)} value={q.data} editable={editable} />
      )}
    </section>
  );
}

function PricingForm({ value, editable }: { value: PricingSettings; editable: boolean }) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [min, setMin] = useState(String(value.markupMin));
  const [max, setMax] = useState(String(value.markupMax));
  const [gap, setGap] = useState(String(value.marketGapMin));
  const [rounding, setRounding] = useState(tiyinToField(value.priceRounding));
  const [localError, setLocalError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => {
      const body: Partial<PricingSettings> = {};
      const nMin = parsePercent(min);
      const nMax = parsePercent(max);
      const nGap = parsePercent(gap);
      const nRound = digits(rounding) ? Number(digits(rounding)) * 100 : null; // so‘m → tiyin
      if (nMin !== null && nMin !== value.markupMin) body.markupMin = nMin;
      if (nMax !== null && nMax !== value.markupMax) body.markupMax = nMax;
      if (nGap !== null && nGap !== value.marketGapMin) body.marketGapMin = nGap;
      if (nRound !== null && nRound !== value.priceRounding) body.priceRounding = nRound;
      return updatePricingSettings(api, body);
    },
    onSuccess: () => {
      // PATCH javobiga tayanmaymiz (backend yuborilmagan maydonlarni undefined qaytarishi mumkin) —
      // GET bilan qayta yuklaymiz.
      void qc.invalidateQueries({ queryKey: KEY });
      // Narx muammolari yangi chegaralar bilan qayta hisoblansin.
      void qc.invalidateQueries({ queryKey: ['admin-product'] });
      toast({ message: t('ad.saved'), tone: 'success' });
    },
  });
  useReportProgress(save.isPending);

  const pct = (v: string) => v.replace(/[^\d.,]/g, '').slice(0, 6);
  const err = localError
    ? localError
    : save.error && isApiError(save.error) && save.error.code === 'PERMISSION_DENIED'
      ? t('ad.permissionDenied')
      : save.error
        ? errorText(save.error, t)
        : null;

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!editable) return;
        const nMin = parsePercent(min);
        const nMax = parsePercent(max);
        if (nMin === null || nMax === null || parsePercent(gap) === null || !digits(rounding)) {
          return setLocalError(t('ad.required'));
        }
        if (nMin > nMax) return setLocalError(t('ad.minMaxError'));
        setLocalError(null);
        save.mutate();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label={t('ad.markupMinLabel')}>
          {(c) => (
            <Input
              {...c}
              inputMode="decimal"
              value={min}
              readOnly={!editable}
              onChange={(e) => setMin(pct(e.target.value))}
            />
          )}
        </FormField>
        <FormField label={t('ad.markupMaxLabel')}>
          {(c) => (
            <Input
              {...c}
              inputMode="decimal"
              value={max}
              readOnly={!editable}
              onChange={(e) => setMax(pct(e.target.value))}
            />
          )}
        </FormField>
        <FormField label={t('ad.marketGapLabel')}>
          {(c) => (
            <Input
              {...c}
              inputMode="decimal"
              value={gap}
              readOnly={!editable}
              onChange={(e) => setGap(pct(e.target.value))}
            />
          )}
        </FormField>
        <FormField label={t('ad.roundingLabel')}>
          {(c) => (
            <Input
              {...c}
              inputMode="numeric"
              value={rounding}
              readOnly={!editable}
              onChange={(e) => setRounding(groupSom(e.target.value))}
            />
          )}
        </FormField>
      </div>
      {err ? <Alert>{err}</Alert> : null}
      {editable ? (
        <Button type="submit" loading={save.isPending} className="self-start">
          {t('ad.save')}
        </Button>
      ) : (
        <p className="text-text-2 m-0 text-[13px]">{t('ad.onlySuperAdmin')}</p>
      )}
    </form>
  );
}
