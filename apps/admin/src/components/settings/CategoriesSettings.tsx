'use client';

import {
  createCategory,
  deleteCategory,
  listAdminCategories,
  updateCategory,
  type AdminCategory,
} from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  Alert,
  Badge,
  Button,
  cx,
  FormField,
  Input,
  Skeleton,
  StateCard,
  useReportProgress,
  useToast,
} from '@zavoddan/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Modal, SELECT, Switch } from '@/components/kit/kit';
import { flattenCategories, subtree } from '@/lib/categories';

type Editing = { category: AdminCategory | null; parentId: string | null };

/** Kategoriyalar daraxti (7.2). Backend xatolari: CATEGORY_NOT_EMPTY, CATEGORY_HAS_PRODUCTS, CATEGORY_CYCLE. */
export function CategoriesSettings() {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);
  const q = useQuery({ queryKey: ['admin-categories'], queryFn: () => listAdminCategories(api) });
  const remove = useMutation({
    mutationFn: (id: string) => deleteCategory(api, id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ message: t('ad.catDeleted'), tone: 'success' });
      setDeleting(null);
    },
  });
  useReportProgress((q.isFetching && !q.isPending) || remove.isPending);

  if (q.isPending) return <Skeleton className="rounded-page h-96" />;
  if (q.isError) return <StateCard icon="alert" tone="error" title={errorText(q.error, t)} />;
  const rows = flattenCategories(q.data);

  return (
    <section className="rounded-page bg-card flex flex-col gap-3 p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[20px] font-extrabold">{t('ad.catTitle')}</h2>
          <span className="text-text-2 text-[14px]">{t('ad.catHint')}</span>
        </div>
        <Button size="sm" onClick={() => setEditing({ category: null, parentId: null })}>
          {t('ad.addCategory')}
        </Button>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {rows.map((c) => (
          <li
            key={c.id}
            className="border-border flex flex-wrap items-center gap-2 border-b py-2 last:border-b-0"
          >
            <span className="min-w-0 flex-1" style={{ paddingLeft: c.depth * 22 }}>
              <span className={cx('text-[15px]', c.depth === 0 && 'font-bold')}>{c.nameUz}</span>
              <span className="text-text-2 ml-2 text-[13px]">
                {c.nameRu} · /{c.slug}
              </span>
              {!c.isActive ? (
                <Badge color="yellow" className="ml-2">
                  {t('ad.hiddenBadge')}
                </Badge>
              ) : null}
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setEditing({ category: null, parentId: c.id })}
            >
              {t('ad.addChild')}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setEditing({ category: c, parentId: c.parentId })}
            >
              {t('ad.edit')}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-on-error-muted"
              onClick={() => {
                remove.reset();
                setDeleting(c);
              }}
            >
              {t('ad.delete')}
            </Button>
          </li>
        ))}
      </ul>
      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.category ? t('ad.catEdit') : t('ad.catNew')}
      >
        {editing ? (
          <CategoryForm all={q.data} editing={editing} onDone={() => setEditing(null)} />
        ) : null}
      </Modal>
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t('ad.delete')}
        width={440}
      >
        <p className="m-0">{t('ad.catDeleteConfirm', { name: deleting?.nameUz ?? '' })}</p>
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

function CategoryForm({
  all,
  editing,
  onDone,
}: {
  all: AdminCategory[];
  editing: Editing;
  onDone: () => void;
}) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const c = editing.category;
  const [parentId, setParentId] = useState(editing.parentId ?? '');
  const [nameUz, setNameUz] = useState(c?.nameUz ?? '');
  const [nameRu, setNameRu] = useState(c?.nameRu ?? '');
  const [slug, setSlug] = useState(c?.slug ?? '');
  const [sort, setSort] = useState(c ? String(c.sort) : '');
  const [active, setActive] = useState(c?.isActive ?? true);
  const [errors, setErrors] = useState<{ nameUz?: string; nameRu?: string }>({});

  const blocked = c ? subtree(all, c.id) : new Set<string>();
  const parents = flattenCategories(all).filter((x) => !blocked.has(x.id));

  const m = useMutation({
    mutationFn: () => {
      const body = {
        parentId: parentId || null,
        nameUz: nameUz.trim(),
        nameRu: nameRu.trim(),
        ...(slug.trim() ? { slug: slug.trim() } : {}),
        ...(sort.trim() ? { sort: Number(sort) } : {}),
        isActive: active,
      };
      return c ? updateCategory(api, c.id, body) : createCategory(api, body);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ message: t('ad.saved'), tone: 'success' });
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
        if (!nameUz.trim()) next.nameUz = t('ad.required');
        if (!nameRu.trim()) next.nameRu = t('ad.required');
        setErrors(next);
        if (Object.keys(next).length === 0) m.mutate();
      }}
    >
      <FormField label={t('ad.parent')}>
        {(f) => (
          <select
            {...f}
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className={SELECT}
          >
            <option value="">{t('ad.parentNone')}</option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {'  '.repeat(p.depth)}
                {p.nameUz}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField label={t('ad.nameUz')} error={errors.nameUz}>
          {(f) => (
            <Input
              {...f}
              value={nameUz}
              maxLength={120}
              invalid={!!errors.nameUz}
              onChange={(e) => setNameUz(e.target.value)}
            />
          )}
        </FormField>
        <FormField label={t('ad.nameRu')} error={errors.nameRu}>
          {(f) => (
            <Input
              {...f}
              value={nameRu}
              maxLength={120}
              invalid={!!errors.nameRu}
              onChange={(e) => setNameRu(e.target.value)}
            />
          )}
        </FormField>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-[1fr_160px]">
        <FormField label={t('ad.slug')} hint={t('ad.slugHint')}>
          {(f) => (
            <Input
              {...f}
              value={slug}
              maxLength={120}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            />
          )}
        </FormField>
        <FormField label={t('ad.sort')}>
          {(f) => (
            <Input
              {...f}
              inputMode="numeric"
              value={sort}
              onChange={(e) => setSort(e.target.value.replace(/\D/g, '').slice(0, 5))}
            />
          )}
        </FormField>
      </div>
      <div className="flex items-center gap-3">
        <Switch checked={active} onChange={setActive} label={t('ad.isActive')} />
        <span className="text-[15px] font-semibold">{t('ad.isActive')}</span>
      </div>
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
