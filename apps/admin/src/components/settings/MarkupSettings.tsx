'use client';

import {
  createMarkupRule,
  deleteMarkupRule,
  getAdminFactory,
  getAdminProduct,
  listAdminCategories,
  listAdminFactories,
  listAdminProducts,
  listMarkupRules,
  updateMarkupRule,
  type MarkupRule,
  type MarkupScope,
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
} from '@zavoddan/ui';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Modal, SearchBox, Switch, TD, TH } from '@/components/kit/kit';
import { SoonCard } from '@/components/kit/soon';
import { PricingLimitsCard, useMarkupRangeHint } from './pricing';
import { flattenCategories } from '@/lib/categories';
import { parsePercent } from '@/lib/money';

const pctInput = (v: string) => v.replace(/[^\d.,]/g, '').slice(0, 6);

/** Ustama qoidalari (7.2): umumiy, kategoriya, zavod va mahsulot darajalari. */
export function MarkupSettings() {
  const { t } = useI18n();
  const { api } = useAuth();
  const rules = useQuery({
    queryKey: ['markup-rules', 'all'],
    queryFn: () => listMarkupRules(api),
  });
  const cats = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => listAdminCategories(api),
  });
  useReportProgress((rules.isFetching && !rules.isPending) || (cats.isFetching && !cats.isPending));

  if (rules.isPending || cats.isPending) return <Skeleton className="rounded-page h-96" />;
  if (rules.isError || cats.isError)
    return <StateCard icon="alert" tone="error" title={errorText(rules.error ?? cats.error, t)} />;

  const global = rules.data.find((r) => r.scope === 'global') ?? null;
  return (
    <>
      <section className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
        <h2 className="m-0 text-[20px] font-extrabold">{t('ad.howTitle')}</h2>
        <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-[14px]">
          {(['product', 'factory', 'category', 'global'] as const).map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className="bg-accent-muted text-on-accent-muted rounded-full px-3 py-1.5 font-semibold">
                {i + 1}. {t(`ad.how.${s}`)}
              </span>
              {i < 3 ? <span className="text-text-2">{t('ad.howElse')}</span> : null}
            </li>
          ))}
        </ol>
        <p className="text-text-2 m-0 text-[14px]">{t('ad.howNote')}</p>
      </section>
      <GlobalRule key={global?.markupPercent ?? 'none'} rule={global} />
      <CategoryRules
        rules={rules.data.filter((r) => r.scope === 'category')}
        categories={cats.data}
      />
      <SpecialRules
        rules={rules.data.filter((r) => r.scope === 'factory' || r.scope === 'product')}
      />
      {/* Dizayndagi bloklar: sozlamalarni o‘qish va narx kalkulyatori endpointi hali yo‘q */}
      <div className="flex flex-wrap gap-3">
        <PricingLimitsCard />
        <SoonCard title={t('ad.checkTitle')} className="min-w-0 flex-[1_1_360px]" />
      </div>
    </>
  );
}

function useRuleMutations() {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const done = (msg: string) => {
    void qc.invalidateQueries({ queryKey: ['markup-rules'] });
    toast({ message: msg, tone: 'success' });
  };
  return { api, t, done };
}

function GlobalRule({ rule }: { rule: MarkupRule | null }) {
  const { api, t, done } = useRuleMutations();
  const rangeHint = useMarkupRangeHint();
  const [v, setV] = useState(rule ? String(rule.markupPercent) : '');
  const [err, setErr] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: (pct: number) =>
      rule
        ? updateMarkupRule(api, rule.id, { markupPercent: pct })
        : createMarkupRule(api, { scope: 'global', markupPercent: pct }),
    onSuccess: () => done(t('ad.ruleSaved')),
  });
  useReportProgress(m.isPending);
  return (
    <section className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
      <h2 className="m-0 text-[20px] font-extrabold">{t('ad.globalTitle')}</h2>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const pct = parsePercent(v);
          if (pct === null) return setErr(t('ad.required'));
          setErr(null);
          m.mutate(pct);
        }}
      >
        <FormField
          label={t('ad.colMarkup')}
          hint={[t('ad.globalHint'), rangeHint].filter(Boolean).join('. ')}
          error={err}
          className="w-[220px]"
        >
          {(c) => (
            <Input
              {...c}
              inputMode="decimal"
              value={v}
              onChange={(e) => setV(pctInput(e.target.value))}
            />
          )}
        </FormField>
        <Button type="submit" loading={m.isPending} className="mb-6">
          {t('ad.save')}
        </Button>
      </form>
      {m.error ? <Alert>{errorText(m.error, t)}</Alert> : null}
    </section>
  );
}

function CategoryRules({
  rules,
  categories,
}: {
  rules: MarkupRule[];
  categories: Parameters<typeof flattenCategories>[0];
}) {
  const { api, t, done } = useRuleMutations();
  const rows = flattenCategories(categories);
  const ruleOf = (id: string) => rules.find((r) => r.scopeId === id) ?? null;
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      rows.map((c) => [c.id, ruleOf(c.id) ? String(ruleOf(c.id)!.markupPercent) : '']),
    ),
  );

  const changed = rows.filter((c) => {
    const r = ruleOf(c.id);
    const pct = parsePercent(values[c.id] ?? '');
    return r ? pct !== r.markupPercent : pct !== null;
  });

  const m = useMutation({
    mutationFn: async () => {
      // Ketma-ket: xato bo‘lsa qaysi qatorda to‘xtagani aniq bo‘ladi.
      for (const c of changed) {
        const r = ruleOf(c.id);
        const pct = parsePercent(values[c.id] ?? '');
        if (r && pct === null) await deleteMarkupRule(api, r.id);
        else if (r && pct !== null) await updateMarkupRule(api, r.id, { markupPercent: pct });
        else if (pct !== null)
          await createMarkupRule(api, { scope: 'category', scopeId: c.id, markupPercent: pct });
      }
    },
    onSettled: () => done(t('ad.ruleSaved')),
  });
  useReportProgress(m.isPending);

  return (
    <section className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[20px] font-extrabold">{t('ad.categoryRules')}</h2>
          <span className="text-text-2 text-[14px]">{t('ad.categoryRulesHint')}</span>
        </div>
        <Button disabled={changed.length === 0} loading={m.isPending} onClick={() => m.mutate()}>
          {t('ad.save')}
        </Button>
      </div>
      {m.error ? <Alert>{errorText(m.error, t)}</Alert> : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-[14px]">
          <thead>
            <tr>
              <th className={TH}>{t('ad.colCategory')}</th>
              <th className={cx(TH, 'w-[160px]')}>{t('ad.colMarkup')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="border-border border-b last:border-b-0">
                <td className={cx(TD, c.depth === 0 && 'font-bold')}>
                  <span style={{ paddingLeft: c.depth * 20 }}>{c.nameUz}</span>
                  {!c.isActive ? (
                    <Badge color="yellow" className="ml-2">
                      {t('ad.hiddenBadge')}
                    </Badge>
                  ) : null}
                </td>
                <td className="px-3 py-1.5">
                  <Input
                    inputMode="decimal"
                    aria-label={`${c.nameUz} — ${t('ad.colMarkup')}`}
                    placeholder={t('ad.notSet')}
                    value={values[c.id] ?? ''}
                    onChange={(e) => setValues((v) => ({ ...v, [c.id]: pctInput(e.target.value) }))}
                    className="h-9"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SpecialRules({ rules }: { rules: MarkupRule[] }) {
  const { api, t, done } = useRuleMutations();
  const { lang } = useI18n();
  const [editing, setEditing] = useState<MarkupRule | 'new' | null>(null);
  const [deleting, setDeleting] = useState<MarkupRule | null>(null);

  // Nomlar: qoidalarda faqat scopeId bor.
  const names = useQueries({
    queries: rules.map((r) => ({
      queryKey: ['rule-name', r.scope, r.scopeId, lang],
      queryFn: async () =>
        r.scope === 'factory'
          ? (await getAdminFactory(api, r.scopeId!)).name
          : await getAdminProduct(api, r.scopeId!).then((p) =>
              lang === 'ru' ? p.live.nameRu || p.live.nameUz : p.live.nameUz,
            ),
      staleTime: 5 * 60_000,
    })),
  });

  const toggle = useMutation({
    mutationFn: (r: MarkupRule) => updateMarkupRule(api, r.id, { isActive: !r.isActive }),
    onSuccess: () => done(t('ad.ruleSaved')),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteMarkupRule(api, id),
    onSuccess: () => {
      done(t('ad.ruleDeleted'));
      setDeleting(null);
    },
  });
  useReportProgress(toggle.isPending || remove.isPending);

  return (
    <section className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
      <div className="flex items-center gap-3">
        <h2 className="m-0 flex-1 text-[20px] font-extrabold">{t('ad.specialRules')}</h2>
        <Button variant="secondary" size="sm" onClick={() => setEditing('new')}>
          {t('ad.addRule')}
        </Button>
      </div>
      {toggle.error ? <Alert>{errorText(toggle.error, t)}</Alert> : null}
      {rules.length === 0 ? (
        <p className="text-text-2 m-0">{t('ad.noRules')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-[14px]">
            <thead>
              <tr>
                <th className={TH}>{t('ad.colLevel')}</th>
                <th className={TH}>{t('ad.colName')}</th>
                <th className={cx(TH, 'text-right')}>{t('ad.colMarkup')}</th>
                <th className={TH}>{t('ad.colActive')}</th>
                <th className={TH} />
              </tr>
            </thead>
            <tbody>
              {rules.map((r, i) => (
                <tr key={r.id} className="border-border border-b last:border-b-0">
                  <td className={TD}>
                    <Badge color={r.scope === 'factory' ? 'blue' : 'green'}>
                      {t(`ad.scope.${r.scope}`)}
                    </Badge>
                  </td>
                  <td className={TD}>
                    {names[i]?.data ?? (names[i]?.isPending ? '…' : r.scopeId)}
                  </td>
                  <td className={cx(TD, 'text-right font-bold tabular-nums')}>
                    {r.markupPercent}%
                  </td>
                  <td className={TD}>
                    <Switch
                      checked={r.isActive}
                      disabled={toggle.isPending}
                      onChange={() => toggle.mutate(r)}
                      label={t('ad.colActive')}
                    />
                  </td>
                  <td className={cx(TD, 'text-right whitespace-nowrap')}>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(r)}>
                      {t('ad.edit')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-on-error-muted"
                      onClick={() => setDeleting(r)}
                    >
                      {t('ad.delete')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? t('ad.specialRules') : t('ad.edit')}
      >
        {editing ? (
          <RuleForm rule={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
        ) : null}
      </Modal>
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t('ad.delete')}
        width={440}
      >
        <p className="m-0">
          {deleting ? `${t(`ad.scope.${deleting.scope}`)} · ${deleting.markupPercent}%` : ''}
        </p>
        {remove.error ? <Alert>{errorText(remove.error, t)}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleting(null)}>
            {t('ad.cancel')}
          </Button>
          <Button
            variant="outline"
            className="text-on-error-muted"
            loading={remove.isPending}
            onClick={() => deleting && remove.mutate(deleting.id)}
          >
            {t('ad.delete')}
          </Button>
        </div>
      </Modal>
    </section>
  );
}

function RuleForm({ rule, onDone }: { rule: MarkupRule | null; onDone: () => void }) {
  const { api, t, done } = useRuleMutations();
  const { lang } = useI18n();
  const [scope, setScope] = useState<Extract<MarkupScope, 'factory' | 'product'>>(
    rule?.scope === 'product' ? 'product' : 'factory',
  );
  const [target, setTarget] = useState<{ id: string; name: string } | null>(
    rule?.scopeId ? { id: rule.scopeId, name: '' } : null,
  );
  const [q, setQ] = useState('');
  const [pct, setPct] = useState(rule ? String(rule.markupPercent) : '');
  const [errors, setErrors] = useState<{ target?: string; pct?: string }>({});

  const search = useQuery({
    queryKey: ['rule-target', scope, q],
    queryFn: async () =>
      scope === 'factory'
        ? (await listAdminFactories(api, { q: q || undefined, limit: 8 })).items.map((f) => ({
            id: f.id,
            name: f.name,
          }))
        : (await listAdminProducts(api, { q: q || undefined, limit: 8 })).items.map((p) => ({
            id: p.id,
            name: `${lang === 'ru' ? p.nameRu || p.nameUz : p.nameUz}${p.factory ? ` · ${p.factory.name}` : ''}`,
          })),
    enabled: !rule,
  });

  const m = useMutation({
    mutationFn: (percent: number) =>
      rule
        ? updateMarkupRule(api, rule.id, { markupPercent: percent })
        : createMarkupRule(api, { scope, scopeId: target!.id, markupPercent: percent }),
    onSuccess: () => {
      done(t('ad.ruleSaved'));
      onDone();
    },
  });
  useReportProgress(m.isPending);

  return (
    <form
      noValidate
      className="flex flex-col gap-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        const next: typeof errors = {};
        const percent = parsePercent(pct);
        if (!rule && !target) next.target = t('ad.required');
        if (percent === null) next.pct = t('ad.required');
        setErrors(next);
        if (percent !== null && Object.keys(next).length === 0) m.mutate(percent);
      }}
    >
      {!rule ? (
        <>
          <div role="radiogroup" aria-label={t('ad.colLevel')} className="flex gap-2">
            {(['factory', 'product'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={scope === s}
                onClick={() => {
                  setScope(s);
                  setTarget(null);
                }}
                className={cx(
                  'inline-flex h-9 cursor-pointer items-center rounded-full border-0 px-3.5 text-[14px] font-semibold',
                  scope === s
                    ? 'bg-accent-muted text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                    : 'bg-card shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
                  FOCUS_RING,
                )}
              >
                {t(`ad.scope.${s}`)}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <SearchBox
              key={scope}
              placeholder={scope === 'factory' ? t('ad.pickFactory2') : t('ad.pickProduct')}
              onSearch={setQ}
            />
            <ul className="border-border m-0 flex max-h-56 list-none flex-col overflow-y-auto rounded-[12px] border p-1">
              {search.isPending ? (
                <li className="p-2">
                  <Skeleton className="h-6" />
                </li>
              ) : (
                (search.data ?? []).map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      aria-pressed={target?.id === o.id}
                      onClick={() => setTarget(o)}
                      className={cx(
                        'w-full cursor-pointer rounded-[10px] border-0 px-3 py-2 text-left text-[14px]',
                        target?.id === o.id
                          ? 'bg-accent-muted font-semibold'
                          : 'hover:bg-surface bg-transparent',
                        FOCUS_RING,
                      )}
                    >
                      {o.name}
                    </button>
                  </li>
                ))
              )}
            </ul>
            {errors.target ? (
              <span role="alert" className="text-on-error-muted text-[13px] font-semibold">
                {errors.target}
              </span>
            ) : null}
          </div>
        </>
      ) : null}
      <FormField label={t('ad.colMarkup')} error={errors.pct}>
        {(c) => (
          <Input
            {...c}
            inputMode="decimal"
            value={pct}
            onChange={(e) => setPct(pctInput(e.target.value))}
          />
        )}
      </FormField>
      {m.error ? <Alert>{errorText(m.error, t)}</Alert> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          {t('ad.cancel')}
        </Button>
        <Button type="submit" loading={m.isPending}>
          {t('ad.save')}
        </Button>
      </div>
    </form>
  );
}
