'use client';

import {
  createMarkupRule,
  deleteMarkupRule,
  getAdminFactory,
  listAdminFactories,
  listMarkupRules,
  updateAdminFactory,
  updateMarkupRule,
  type AdminFactoryDetail,
  type FactoryStatus,
  type MarkupRule,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Alert,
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
  type BadgeColor,
} from '@zavoddan/ui';
import { formatPhone } from '@zavoddan/utils';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  PageHeader,
  Pager,
  RowButton,
  SearchBox,
  SELECT,
  Switch,
  TabBar,
  TD,
  TH,
} from '@/components/kit/kit';
import { SoonBadge } from '@/components/kit/soon';
import { useMarkupRangeHint } from '@/components/settings/pricing';
import { groupSom, parsePercent, somToTiyin, tiyinToField } from '@/lib/money';
import { can } from '@/lib/permissions';

const LIMIT = 20;
const STATUSES: FactoryStatus[] = ['active', 'paused', 'blocked'];
const STATUS_BADGE: Record<FactoryStatus, BadgeColor> = {
  active: 'green',
  paused: 'yellow',
  blocked: 'red',
};

/**
 * Dizayn: «Admin: zavodlar». «Arizalar» tabi, tekshiruv ro‘yxati (hujjatlar, tashrif, shartnoma),
 * «Zavod qo‘shish» va mas’ul shaxs uchun backend endpointi yo‘q — ko‘rsatilmagan.
 */
export function FactoriesView() {
  const { t } = useI18n();
  const { api } = useAuth();
  const params = useSearchParams();
  const initial = params.get('status') as FactoryStatus | null;
  const [status, setStatus] = useState<FactoryStatus>(
    initial && STATUSES.includes(initial) ? initial : 'active',
  );
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = useQuery({
    queryKey: ['admin-factories', { status, page, q }],
    queryFn: () => listAdminFactories(api, { status, q: q || undefined, page, limit: LIMIT }),
    placeholderData: keepPreviousData,
  });
  useReportProgress(list.isFetching && !list.isPending);
  const items = list.data?.items ?? [];

  return (
    <>
      <PageHeader title={t('ad.factoriesTitle')}>
        <Button size="sm" disabled title={t('ad.soonText')}>
          {t('ad.addFactory')}
        </Button>
        <SearchBox
          placeholder={t('ad.factoriesSearch')}
          onSearch={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <TabBar
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
            setSelectedId(null);
          }}
          tabs={STATUSES.map((s) => ({
            value: s,
            label: (
              <>
                {t(`ad.factoryStatus.${s}`)}
                {s === status && list.data ? (
                  <span className="text-text-3">· {list.data.total}</span>
                ) : null}
              </>
            ),
          }))}
        />
        <span
          aria-disabled="true"
          title={t('ad.soonText')}
          className="text-text-3 inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold"
        >
          {t('ad.tabApplications')} <SoonBadge />
        </span>
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <section
          className={cx(
            'rounded-container bg-card min-w-0 flex-[1_1_560px] overflow-x-auto px-2 py-2 md:px-4',
            selectedId && 'hidden md:block',
          )}
        >
          {list.isPending ? (
            <Skeleton className="h-72" />
          ) : list.isError ? (
            <StateCard icon="alert" tone="error" title={errorText(list.error, t)} />
          ) : items.length === 0 ? (
            <p className="text-text-2 m-0 py-10 text-center">{t('ad.noFactories')}</p>
          ) : (
            <table className="w-full min-w-[620px] border-collapse text-[14px]">
              <thead>
                <tr>
                  <th className={TH}>{t('ad.colFactory')}</th>
                  <th className={TH}>{t('ad.colInn')}</th>
                  <th className={TH}>{t('ad.colRegion')}</th>
                  <th className={TH}>{t('ad.colPermission')}</th>
                  <th className={TH}>{t('ad.colStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((f) => (
                  <tr
                    key={f.id}
                    className={cx(
                      'border-border border-b last:border-b-0',
                      f.id === selectedId && 'bg-accent-muted',
                    )}
                  >
                    <td className={TD}>
                      <RowButton on={f.id === selectedId} onClick={() => setSelectedId(f.id)}>
                        {f.name}
                      </RowButton>
                      <span className="text-text-2 block text-[12px]">{f.legalName}</span>
                    </td>
                    <td className={cx(TD, 'tabular-nums')}>{f.inn}</td>
                    <td className={TD}>{f.region}</td>
                    <td className={TD}>
                      <Badge color={f.canSubmitProducts ? 'green' : 'yellow'}>
                        {f.canSubmitProducts ? t('ad.on') : t('ad.off')}
                      </Badge>
                    </td>
                    <td className={TD}>
                      <Badge color={STATUS_BADGE[f.status]}>
                        {t(`ad.factoryStatus.${f.status}`)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {list.data ? (
            <Pager page={page} total={list.data.total} limit={LIMIT} onPage={setPage} />
          ) : null}
        </section>
        <aside
          className={cx(
            'min-w-[300px] flex-[1_1_100%] md:flex-[0_1_400px]',
            !selectedId && 'hidden md:block',
          )}
        >
          {selectedId ? (
            <FactoryPanel key={selectedId} id={selectedId} onBack={() => setSelectedId(null)} />
          ) : (
            <div className="rounded-container bg-card text-text-2 p-6 text-center text-[14px]">
              {t('ad.pickFactory')}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function FactoryPanel({ id, onBack }: { id: string; onBack: () => void }) {
  const { t } = useI18n();
  const { api, me } = useAuth();
  const canCatalog = can(me, 'catalog');
  const f = useQuery({ queryKey: ['admin-factory', id], queryFn: () => getAdminFactory(api, id) });
  const rules = useQuery({
    queryKey: ['markup-rules', 'factory'],
    queryFn: () => listMarkupRules(api, 'factory'),
    enabled: canCatalog,
  });
  useReportProgress((f.isFetching && !f.isPending) || (rules.isFetching && !rules.isPending));

  return (
    <section className="rounded-container bg-card shadow-med flex flex-col gap-3.5 p-5 md:p-[22px]">
      <button
        type="button"
        onClick={onBack}
        className={cx(
          'text-accent cursor-pointer self-start border-0 bg-transparent p-0 text-[14px] font-semibold md:hidden',
          FOCUS_RING,
        )}
      >
        ‹ {t('ad.back')}
      </button>
      {f.isPending || (canCatalog && rules.isPending) ? (
        <Skeleton className="h-96" />
      ) : f.isError ? (
        <Alert>{errorText(f.error, t)}</Alert>
      ) : (
        <FactoryDetail
          key={`${f.data.status}:${f.data.deliveryFee}:${rules.data?.find((r) => r.scopeId === id)?.markupPercent ?? ''}`}
          factory={f.data}
          rule={canCatalog ? (rules.data?.find((r) => r.scopeId === id) ?? null) : undefined}
        />
      )}
    </section>
  );
}

function FactoryDetail({
  factory: f,
  rule,
}: {
  factory: AdminFactoryDetail;
  /** undefined — ustamalarni ko‘rishga ruxsat yo‘q. */
  rule: MarkupRule | null | undefined;
}) {
  const { t } = useI18n();
  const rangeHint = useMarkupRangeHint();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [status, setStatus] = useState<FactoryStatus>(f.status);
  const [fee, setFee] = useState(tiyinToField(f.deliveryFee));
  const [markup, setMarkup] = useState(rule ? String(rule.markupPercent) : '');

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ['admin-factory', f.id] });
    void qc.invalidateQueries({ queryKey: ['admin-factories'] });
  };

  const permission = useMutation({
    mutationFn: (v: boolean) => updateAdminFactory(api, f.id, { canSubmitProducts: v }),
    onSuccess: () => {
      refresh();
      toast({ message: t('ad.saved'), tone: 'success' });
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const patch: { status?: FactoryStatus; deliveryFee?: number } = {};
      if (status !== f.status) patch.status = status;
      const feeT = somToTiyin(fee) ?? 0;
      if (feeT !== f.deliveryFee) patch.deliveryFee = feeT;
      // Avval ustama: MARKUP_OUT_OF_RANGE bo‘lsa zavod maydonlari ham saqlanmaydi.
      if (rule !== undefined) {
        const pct = parsePercent(markup);
        if (pct === null && rule) await deleteMarkupRule(api, rule.id);
        else if (pct !== null && rule && pct !== rule.markupPercent)
          await updateMarkupRule(api, rule.id, { markupPercent: pct });
        else if (pct !== null && !rule)
          await createMarkupRule(api, { scope: 'factory', scopeId: f.id, markupPercent: pct });
      }
      if (Object.keys(patch).length) await updateAdminFactory(api, f.id, patch);
    },
    onSuccess: () => {
      refresh();
      void qc.invalidateQueries({ queryKey: ['markup-rules'] });
      toast({ message: t('ad.saved'), tone: 'success' });
    },
  });
  useReportProgress(permission.isPending || save.isPending);

  const row = (label: string, value: string | number | null | undefined) => (
    <>
      <dt className="text-text-2">{label}</dt>
      <dd className="m-0 text-right font-semibold">{value || '—'}</dd>
    </>
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-[20px] font-extrabold">{f.name}</h2>
        <Badge color={STATUS_BADGE[f.status]}>{t(`ad.factoryStatus.${f.status}`)}</Badge>
      </div>
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
        {row(t('ad.legalName'), `${f.legalForm} «${f.legalName}»`)}
        {row(t('ad.inn'), f.inn)}
        {row(t('ad.region'), f.region)}
        {row(t('ad.address'), f.address)}
        {row(t('ad.founded'), f.foundedYear)}
        {row(t('ad.colRating'), f.ratingCount ? `${f.ratingAvg} · ${f.ratingCount}` : null)}
      </dl>
      <div className="rounded-element bg-surface flex flex-col gap-1.5 p-3 text-[14px]">
        <strong className="text-text-2 text-[13px]">{t('ad.members')}</strong>
        {f.members.length === 0 ? (
          <span className="text-text-2">{t('ad.noMembers')}</span>
        ) : (
          f.members.map((m) => (
            <span key={m.id} className="flex items-center gap-2">
              {m.phone ? (
                <a href={`tel:${m.phone}`} className="text-accent font-semibold">
                  {formatPhone(m.phone)}
                </a>
              ) : (
                '—'
              )}
              {!m.isActive ? <Badge color="yellow">{t('ad.memberOff')}</Badge> : null}
            </span>
          ))
        )}
      </div>

      <div className="rounded-element bg-surface flex items-center gap-2 p-3.5 text-[14px]">
        <strong className="flex-1">{t('ad.checklist')}</strong>
        <SoonBadge />
      </div>
      <div className="rounded-element bg-surface flex items-start gap-3 p-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <strong className="text-[15px]">{t('ad.permissionTitle')}</strong>
          <span className="text-text-2 text-[13px]">{t('ad.permissionText')}</span>
        </div>
        <Switch
          checked={f.canSubmitProducts}
          disabled={permission.isPending}
          onChange={(v) => permission.mutate(v)}
          label={t('ad.permissionTitle')}
        />
      </div>
      {permission.error ? <Alert>{errorText(permission.error, t)}</Alert> : null}

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <FormField label={t('ad.statusLabel')}>
          {(c) => (
            <select
              {...c}
              value={status}
              onChange={(e) => setStatus(e.target.value as FactoryStatus)}
              className={SELECT}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`ad.factoryStatus.${s}`)}
                </option>
              ))}
            </select>
          )}
        </FormField>
        {rule !== undefined ? (
          <FormField
            label={t('ad.factoryMarkup')}
            hint={[t('ad.factoryMarkupHint'), rangeHint].filter(Boolean).join('. ')}
          >
            {(c) => (
              <Input
                {...c}
                inputMode="decimal"
                value={markup}
                onChange={(e) => setMarkup(e.target.value.replace(/[^\d.,]/g, '').slice(0, 6))}
              />
            )}
          </FormField>
        ) : null}
        <FormField label={t('ad.deliveryFee')}>
          {(c) => (
            <Input
              {...c}
              inputMode="numeric"
              value={fee}
              onChange={(e) => setFee(groupSom(e.target.value))}
            />
          )}
        </FormField>
        {save.error ? <Alert>{errorText(save.error, t)}</Alert> : null}
        <Button type="submit" loading={save.isPending}>
          {t('ad.save')}
        </Button>
      </form>
    </>
  );
}
