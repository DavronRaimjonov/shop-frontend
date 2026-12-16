'use client';

import {
  approveProduct,
  getAdminProduct,
  rejectProduct,
  requestProductChanges,
  updateAdminProduct,
  type AdminProduct,
  type AdminVariantData,
  type PricePreview,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Alert,
  ApiImg,
  Badge,
  Button,
  cx,
  FOCUS_RING,
  FormField,
  Input,
  Skeleton,
  StateCard,
  useReportProgress,
  useToast,
} from '@zavoddan/ui';
import { formatDate, formatMoney } from '@zavoddan/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { Modal, TD, TEXTAREA, TH } from '@/components/kit/kit';
import { groupSom, parsePercent, somToTiyin, tiyinToField } from '@/lib/money';
import { useMarkupRangeHint, usePriceProblemText } from '@/components/settings/pricing';
import { PRODUCT_BADGE } from './status';

/** Dizayn: «Admin: yangi mahsulot» — zavod yuborgan mahsulotni tekshirish va narxlash (7.1). */
export function ProductReview({ id }: { id: string }) {
  const { t } = useI18n();
  const { api } = useAuth();
  const q = useQuery({ queryKey: ['admin-product', id], queryFn: () => getAdminProduct(api, id) });
  useReportProgress(q.isFetching && !q.isPending);

  if (q.isPending) return <Skeleton className="rounded-page h-[480px]" />;
  if (q.isError)
    return (
      <StateCard
        icon="alert"
        tone="error"
        title={errorText(q.error, t)}
        headingLevel={1}
        actions={
          <Link href="/products" className="text-accent font-semibold">
            ‹ {t('ad.allProducts')}
          </Link>
        }
      />
    );
  return <Review product={q.data} />;
}

type Decision = 'reject' | 'changes';

function Review({ product: p }: { product: AdminProduct }) {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [variantId, setVariantId] = useState(p.pricing[0]?.variantId ?? null);

  const data = p.pendingChanges?.data ?? p.live;
  const inReview = p.status === 'review' || p.pendingChanges?.state === 'review';
  const hasProblems = p.pricing.some((x) => x.problems.length > 0);
  const name = lang === 'ru' ? data.nameRu || data.nameUz : data.nameUz;
  const submittedAt =
    p.pendingChanges?.submittedAt ?? p.history.find((h) => h.action === 'submitted')?.at;

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ['admin-product', p.id] });
    void qc.invalidateQueries({ queryKey: ['admin-products'] });
  };
  const approve = useMutation({
    mutationFn: () => approveProduct(api, p.id),
    onSuccess: () => {
      refresh();
      toast({ message: t('ad.approved'), tone: 'success' });
    },
  });
  const archive = useMutation({
    mutationFn: (archived: boolean) => updateAdminProduct(api, p.id, { archived }),
    onSuccess: (_, archived) => {
      refresh();
      toast({ message: archived ? t('ad.archived') : t('ad.unarchived'), tone: 'success' });
    },
  });
  useReportProgress(approve.isPending || archive.isPending);
  const error = approve.error ?? archive.error;

  const variant = data.variants.find((v) => v.id === variantId) ?? data.variants[0];
  const preview = p.pricing.find((x) => x.variantId === variant?.id);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <Link href="/products" className={cx('text-text-2 text-[14px]', FOCUS_RING)}>
            ‹ {t('ad.allProducts')}
          </Link>
          <h1 className="m-0 flex flex-wrap items-center gap-2 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
            {inReview ? t('ad.reviewTitle') : name}
            <Badge color={PRODUCT_BADGE[p.status]}>{t(`fp.status.${p.status}`)}</Badge>
            {p.pendingChanges ? (
              <Badge color={p.pendingChanges.state === 'review' ? 'blue' : 'yellow'}>
                {p.pendingChanges.state === 'review' ? t('fp.pendingReview') : t('fp.pendingDraft')}
              </Badge>
            ) : null}
          </h1>
          <div className="text-text-2 text-[14px]">
            {p.factory && submittedAt
              ? t('ad.sentBy', {
                  factory: p.factory.name,
                  time: formatDate(submittedAt, lang, 'datetime'),
                })
              : p.factory?.name}
            {inReview && p.status === 'review' ? ` · ${t('ad.siteNote')}` : null}
          </div>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          {inReview ? (
            <>
              <Button
                variant="outline"
                className="text-on-error-muted"
                onClick={() => setDecision('reject')}
              >
                {t('ad.reject')}
              </Button>
              <Button variant="outline" onClick={() => setDecision('changes')}>
                {t('ad.requestChanges')}
              </Button>
              <Button
                disabled={hasProblems}
                loading={approve.isPending}
                onClick={() => approve.mutate()}
                title={hasProblems ? t('ad.approveBlocked') : undefined}
              >
                {t('ad.approve')}
              </Button>
            </>
          ) : p.status === 'active' ? (
            <Button
              variant="outline"
              className="text-on-error-muted"
              loading={archive.isPending}
              onClick={() => archive.mutate(true)}
            >
              {t('ad.archive')}
            </Button>
          ) : p.status === 'archived' ? (
            <Button
              variant="outline"
              loading={archive.isPending}
              onClick={() => archive.mutate(false)}
            >
              {t('ad.unarchive')}
            </Button>
          ) : null}
        </div>
      </div>

      {p.pendingChanges && p.status === 'active' ? (
        <Alert tone="info">{t('ad.changesNote')}</Alert>
      ) : null}
      {inReview && hasProblems ? <Alert tone="warning">{t('ad.approveBlocked')}</Alert> : null}
      {error ? <Alert>{errorText(error, t)}</Alert> : null}

      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-4">
          <Basics product={p} />
          <section className="rounded-container bg-card flex flex-col gap-3.5 p-5 md:p-[22px]">
            <h2 className="m-0 text-[18px] font-extrabold">{t('ad.images')}</h2>
            {p.images.length === 0 ? (
              <p className="text-text-2 m-0">{t('ad.noImages')}</p>
            ) : (
              <div className="grid max-w-[720px] grid-cols-3 gap-2.5 sm:grid-cols-5">
                {p.images.map((img, i) => (
                  <div
                    key={img.id}
                    className={cx(
                      'rounded-element bg-surface relative aspect-square overflow-hidden',
                      i === 0 && 'shadow-[inset_0_0_0_2px_var(--color-accent)]',
                    )}
                  >
                    <ApiImg image={img} alt="" sizes="160px" className="size-full object-cover" />
                    {i === 0 ? (
                      <Badge color="green" className="absolute bottom-1.5 left-1.5">
                        {t('ad.mainImage')}
                      </Badge>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="rounded-container bg-card flex flex-col gap-3.5 overflow-x-auto p-5 md:p-[22px]">
            <h2 className="m-0 text-[18px] font-extrabold">{t('ad.variants')}</h2>
            <table className="w-full min-w-[520px] border-collapse text-[14px]">
              <thead>
                <tr>
                  <th className={TH}>{t('ad.colVariant')}</th>
                  <th className={cx(TH, 'text-right')}>{t('ad.colFactoryPrice')}</th>
                  <th className={cx(TH, 'text-right')}>{t('ad.colSalePrice')}</th>
                  <th className={cx(TH, 'text-right')}>{t('ad.colStock')}</th>
                  <th className={TH}>{t('ad.colBarcode')}</th>
                </tr>
              </thead>
              <tbody>
                {data.variants.map((v) => {
                  const pr = p.pricing.find((x) => x.variantId === v.id);
                  return (
                    <tr key={v.id} className="border-border border-b last:border-b-0">
                      <td className={cx(TD, 'font-semibold')}>
                        {v.name}
                        {pr && pr.problems.length > 0 ? (
                          <Badge color="red" className="ml-2">
                            !
                          </Badge>
                        ) : null}
                      </td>
                      <td className={cx(TD, 'text-right tabular-nums')}>
                        {formatMoney(v.factoryPrice, { currency: false })}
                      </td>
                      <td className={cx(TD, 'text-right font-semibold tabular-nums')}>
                        {pr?.salePrice != null
                          ? formatMoney(pr.salePrice, { currency: false })
                          : '—'}
                      </td>
                      <td className={cx(TD, 'text-right tabular-nums')}>{v.stockQty ?? '—'}</td>
                      <td className={cx(TD, 'text-text-2')}>{v.barcode ?? '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="rounded-container bg-info-muted text-on-info-muted px-3.5 py-3 text-[13px]">
              {t('ad.stockZeroNote')}
            </div>
          </section>
          {p.history.length > 0 ? (
            <section className="rounded-container bg-card flex flex-col gap-3 p-5 md:p-[22px]">
              <h2 className="m-0 text-[18px] font-extrabold">{t('ad.moderationHistory')}</h2>
              <ol className="m-0 flex list-none flex-col gap-2.5 p-0 text-[14px]">
                {p.history.map((h, i) => (
                  <li key={i} className="border-border border-l-2 pl-3">
                    <strong>
                      {h.action in ACTIONS ? t(`ad.action.${h.action as Action}`) : h.action}
                    </strong>
                    <span className="text-text-2 ml-2 text-[12px]">
                      {formatDate(h.at, lang, 'datetime')}
                    </span>
                    {h.comment ? <span className="text-text-2 block">{h.comment}</span> : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>

        <aside className="flex min-w-[300px] flex-[1_1_100%] flex-col gap-4 md:flex-[0_1_380px]">
          {variant && preview ? (
            <PricingCard
              key={`${variant.id}:${variant.markupPercent ?? ''}:${variant.marketPrice ?? ''}`}
              productId={p.id}
              variants={data.variants}
              variant={variant}
              preview={preview}
              onPick={setVariantId}
            />
          ) : null}
          <section className="rounded-container bg-card flex flex-col gap-2.5 p-5 md:p-[22px]">
            <h2 className="m-0 text-[18px] font-extrabold">{t('ad.cardPreview')}</h2>
            <div className="rounded-container bg-surface w-[190px] p-2 pb-3">
              <div className="rounded-element bg-card relative aspect-square overflow-hidden">
                {p.images[0] ? (
                  <ApiImg
                    image={p.images[0]}
                    alt=""
                    sizes="190px"
                    className="size-full object-cover"
                  />
                ) : null}
                {preview?.discountPercent ? (
                  <Badge color="red" className="absolute top-2 left-2">
                    −{Math.round(preview.discountPercent)}%
                  </Badge>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5 px-1 pt-2.5">
                <strong className="text-[18px]">
                  {preview?.salePrice != null ? formatMoney(preview.salePrice, { lang }) : '—'}
                </strong>
                {preview?.marketPrice ? (
                  <s className="text-text-2 text-[13px]">
                    {formatMoney(preview.marketPrice, { lang })}
                  </s>
                ) : null}
                <span className="text-[14px]">
                  {name}
                  {variant ? `, ${variant.name}` : ''}
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <DecisionModal productId={p.id} decision={decision} onClose={() => setDecision(null)} />
    </>
  );
}

const ACTIONS = { submitted: 1, withdrawn: 1, approved: 1, rejected: 1, changes_requested: 1 };
type Action = keyof typeof ACTIONS;

function Basics({ product: p }: { product: AdminProduct }) {
  const { t } = useI18n();
  const d = p.pendingChanges?.data ?? p.live;
  const attrs = Object.entries(d.attributes).filter(([, v]) => v !== null && v !== '');
  const row = (label: string, value: string | null | undefined) => (
    <div className="flex flex-col gap-1">
      <dt className="text-text-2 text-[13px] font-bold">{label}</dt>
      <dd className="m-0 text-[15px] whitespace-pre-line">{value || '—'}</dd>
    </div>
  );
  return (
    <section className="rounded-container bg-card flex flex-col gap-3.5 p-5 md:p-[22px]">
      <h2 className="m-0 text-[18px] font-extrabold">{t('ad.basics')}</h2>
      <dl className="m-0 grid gap-3.5 sm:grid-cols-2">
        {row(t('ad.nameUz'), d.nameUz)}
        {row(t('ad.nameRu'), d.nameRu)}
        {row(t('ad.category'), p.category?.nameUz)}
        {row(t('ad.factory'), p.factory?.name)}
        {row(t('ad.descUz'), d.descriptionUz)}
        {row(t('ad.descRu'), d.descriptionRu)}
      </dl>
      {attrs.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <strong className="text-text-2 text-[13px]">{t('ad.attributes')}</strong>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[14px]">
            {attrs.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-text-2">{k}</dt>
                <dd className="m-0">{String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </section>
  );
}

function PricingCard({
  productId,
  variants,
  variant,
  preview,
  onPick,
}: {
  productId: string;
  variants: AdminVariantData[];
  variant: AdminVariantData;
  preview: PricePreview;
  onPick: (id: string) => void;
}) {
  const { t, lang } = useI18n();
  const problemText = usePriceProblemText();
  const rangeHint = useMarkupRangeHint();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [markup, setMarkup] = useState(
    variant.markupPercent != null ? String(variant.markupPercent) : '',
  );
  const [market, setMarket] = useState(tiyinToField(variant.marketPrice ?? preview.marketPrice));

  const save = useMutation({
    mutationFn: () => {
      const marketPrice = somToTiyin(market);
      return updateAdminProduct(api, productId, {
        variants: [
          {
            id: variant.id,
            markupPercent: parsePercent(markup),
            ...(marketPrice !== null && { marketPrice }),
          },
        ],
      });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-product', productId] });
      toast({ message: t('ad.pricingSaved'), tone: 'success' });
    },
  });
  useReportProgress(save.isPending);

  return (
    <section className="rounded-container bg-card shadow-med flex flex-col gap-3.5 p-5 md:p-[22px]">
      <h2 className="m-0 text-[18px] font-extrabold">
        {t('ad.pricingTitle', { name: variant.name })}
      </h2>
      {variants.length > 1 ? (
        <div className="flex flex-wrap gap-1.5" role="group">
          {variants.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === variant.id}
              onClick={() => onPick(v.id)}
              className={cx(
                'inline-flex h-9 cursor-pointer items-center rounded-full border-0 px-3.5 text-[14px] font-semibold',
                v.id === variant.id
                  ? 'bg-accent-muted text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                  : 'bg-card text-text-1 shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
                FOCUS_RING,
              )}
            >
              {v.name}
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex justify-between text-[14px]">
        <span className="text-text-2">{t('ad.factoryPrice')}</span>
        <strong className="tabular-nums">{formatMoney(preview.factoryPrice, { lang })}</strong>
      </div>
      <FormField
        label={t('ad.markup')}
        hint={[
          t('ad.markupHint'),
          preview.markupPercent != null && preview.markupSource
            ? t('ad.markupNow', {
                pct: preview.markupPercent,
                source: t(`ad.markupSource.${preview.markupSource}`),
              })
            : null,
          rangeHint,
        ]
          .filter(Boolean)
          .join('. ')}
      >
        {(c) => (
          <Input
            {...c}
            inputMode="decimal"
            value={markup}
            placeholder={preview.markupPercent != null ? String(preview.markupPercent) : ''}
            onChange={(e) => setMarkup(e.target.value.replace(/[^\d.,]/g, '').slice(0, 6))}
          />
        )}
      </FormField>
      <div className="rounded-element bg-accent-muted text-on-accent-muted p-3.5">
        <div className="text-[13px] font-semibold">{t('ad.salePrice')}</div>
        <div className="text-[28px] font-extrabold tracking-[-0.02em]">
          {preview.salePrice != null
            ? formatMoney(preview.salePrice, { lang })
            : t('ad.salePriceNone')}
        </div>
        {preview.salePrice != null ? (
          <div className="text-[13px]">{t('ad.salePriceHint')}</div>
        ) : null}
      </div>
      <FormField label={t('ad.marketPrice')} hint={t('ad.marketHint')}>
        {(c) => (
          <Input
            {...c}
            inputMode="numeric"
            value={market}
            onChange={(e) => setMarket(groupSom(e.target.value))}
          />
        )}
      </FormField>
      {preview.salePrice != null && preview.marketPrice ? (
        <div className="flex flex-wrap items-center gap-2 text-[14px]">
          <span className="text-text-2">{t('ad.onSite')}</span>
          <s className="text-text-2">{formatMoney(preview.marketPrice, { currency: false })}</s>
          <strong>{formatMoney(preview.salePrice, { currency: false })}</strong>
          {preview.discountPercent ? (
            <span className="inline-flex h-[22px] items-center rounded-full bg-[#F5B400] px-2 text-[12px] font-bold text-[#1B211C]">
              {t('ad.savings', { pct: preview.discountPercent })}
            </span>
          ) : null}
        </div>
      ) : null}
      {preview.problems.length > 0 ? (
        <ul className="bg-error-muted text-on-error-muted rounded-element m-0 flex list-none flex-col gap-1 p-3 text-[13px] font-semibold">
          {preview.problems.map((pr) => (
            <li key={pr}>{problemText(pr)}</li>
          ))}
        </ul>
      ) : null}
      {save.error ? <Alert>{errorText(save.error, t)}</Alert> : null}
      <Button variant="secondary" loading={save.isPending} onClick={() => save.mutate()}>
        {t('ad.savePricing')}
      </Button>
    </section>
  );
}

function DecisionModal({
  productId,
  decision,
  onClose,
}: {
  productId: string;
  decision: Decision | null;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [comment, setComment] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: () =>
      decision === 'reject'
        ? rejectProduct(api, productId, comment.trim())
        : requestProductChanges(api, productId, comment.trim()),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-product', productId] });
      void qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast({
        message: decision === 'reject' ? t('ad.rejected') : t('ad.returned'),
        tone: 'success',
      });
      setComment('');
      onClose();
    },
  });
  useReportProgress(m.isPending);

  return (
    <Modal
      open={decision !== null}
      onClose={onClose}
      title={decision === 'reject' ? t('ad.reject') : t('ad.requestChanges')}
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!comment.trim()) return setErr(t('ad.commentRequired'));
          setErr(null);
          m.mutate();
        }}
      >
        <FormField label={t('ad.commentLabel')} error={err}>
          {(c) => (
            <textarea
              {...c}
              value={comment}
              maxLength={1000}
              onChange={(e) => setComment(e.target.value)}
              className={cx(TEXTAREA, 'min-h-28')}
            />
          )}
        </FormField>
        {m.error ? <Alert>{errorText(m.error, t)}</Alert> : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t('ad.cancel')}
          </Button>
          <Button
            type="submit"
            loading={m.isPending}
            variant={decision === 'reject' ? 'outline' : 'primary'}
            className={decision === 'reject' ? 'text-on-error-muted' : undefined}
          >
            {decision === 'reject' ? t('ad.reject') : t('ad.send')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
