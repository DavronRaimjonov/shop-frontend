'use client';

import {
  createBanner,
  deleteBanner,
  listAdminBanners,
  reorderBanners,
  updateBanner,
  uploadFile,
  type AdminBanner,
  type ApiImage,
  type BannerInput,
  type BannerLinkType,
  type BannerPlacement,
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
  FormField,
  Input,
  Skeleton,
  Spinner,
  StateCard,
  useReportProgress,
  useToast,
  type BadgeColor,
} from '@zavoddan/ui';
import { formatDate } from '@zavoddan/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { Modal, PageHeader, SELECT, Switch } from '@/components/kit/kit';
import { SoonCard } from '@/components/kit/soon';

const PLACEMENTS: BannerPlacement[] = ['home_hero', 'home_side', 'catalog'];
const LINK_TYPES: BannerLinkType[] = ['category', 'factory', 'product', 'url'];
const EFFECTIVE_BADGE: Record<AdminBanner['effective'], BadgeColor> = {
  live: 'green',
  scheduled: 'blue',
  ended: 'red',
  hidden: 'yellow',
};
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Dizayn: «Admin: kontent». «Bosh sahifa bloklari» va «Ma’lumot sahifalari» uchun backend endpointi
 * yo‘q — faqat bannerlar. «Saytda ko‘rish» tugmasi o‘rniga har bannerning holati (`effective`).
 */
export function BannersView() {
  const { t } = useI18n();
  const { api } = useAuth();
  const [editing, setEditing] = useState<AdminBanner | 'new' | null>(null);
  const q = useQuery({ queryKey: ['admin-banners'], queryFn: () => listAdminBanners(api) });
  useReportProgress(q.isFetching && !q.isPending);

  return (
    <>
      <PageHeader title={t('ad.contentTitle')} sub={t('ad.contentHint')}>
        <Button onClick={() => setEditing('new')}>{t('ad.newBanner')}</Button>
      </PageHeader>
      {q.isPending ? (
        <Skeleton className="rounded-page h-96" />
      ) : q.isError ? (
        <StateCard icon="alert" tone="error" title={errorText(q.error, t)} />
      ) : (
        PLACEMENTS.map((pl) => (
          <PlacementSection
            key={pl}
            placement={pl}
            banners={q.data.filter((b) => b.placement === pl).sort((a, b) => a.sort - b.sort)}
            onEdit={setEditing}
          />
        ))
      )}
      {/* Dizayndagi bloklar — backend endpointi hali yo‘q */}
      <div className="flex flex-wrap gap-3">
        <SoonCard title={t('ad.blocksTitle')} className="min-w-0 flex-[1_1_360px]" />
        <SoonCard title={t('ad.pagesTitle')} className="min-w-0 flex-[1_1_360px]" />
      </div>
      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? t('ad.bannerNew') : t('ad.bannerEdit')}
        width={640}
      >
        {editing ? (
          <BannerForm banner={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
        ) : null}
      </Modal>
    </>
  );
}

function PlacementSection({
  placement,
  banners,
  onEdit,
}: {
  placement: BannerPlacement;
  banners: AdminBanner[];
  onEdit: (b: AdminBanner) => void;
}) {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [deleting, setDeleting] = useState<AdminBanner | null>(null);

  const reorder = useMutation({
    mutationFn: (ids: string[]) => reorderBanners(api, placement, ids),
    onSettled: () => void qc.invalidateQueries({ queryKey: ['admin-banners'] }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteBanner(api, id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-banners'] });
      toast({ message: t('ad.bannerDeleted'), tone: 'success' });
      setDeleting(null);
    },
  });
  useReportProgress(reorder.isPending || remove.isPending);

  const move = (i: number, dir: -1 | 1) => {
    const ids = banners.map((b) => b.id);
    const j = i + dir;
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    reorder.mutate(ids);
  };

  return (
    <section className="rounded-page bg-card flex flex-col gap-4 p-5 md:p-6">
      <h2 className="m-0 text-[20px] font-extrabold">{t(`ad.placement.${placement}`)}</h2>
      {reorder.error ? <Alert>{errorText(reorder.error, t)}</Alert> : null}
      {banners.length === 0 ? (
        <p className="text-text-2 m-0">{t('ad.noBanners')}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {banners.map((b, i) => (
            <li
              key={b.id}
              className="rounded-container bg-surface flex flex-wrap items-center gap-4 p-3"
            >
              <div className="rounded-element bg-card relative aspect-[16/9] w-[200px] shrink-0 overflow-hidden">
                {b.image ? (
                  <ApiImg image={b.image} alt="" sizes="200px" className="size-full object-cover" />
                ) : null}
              </div>
              <div className="flex min-w-[220px] flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-[16px]">{b.title || '—'}</strong>
                  <Badge color={EFFECTIVE_BADGE[b.effective]}>
                    {t(`ad.effective.${b.effective}`)}
                  </Badge>
                  {b.badge ? <Badge color="yellow">{b.badge}</Badge> : null}
                </div>
                {b.subtitle ? <span className="text-text-2 text-[14px]">{b.subtitle}</span> : null}
                <span className="text-text-2 text-[13px]">
                  {b.startsAt || b.endsAt
                    ? `${b.startsAt ? formatDate(b.startsAt, lang) : '…'} – ${b.endsAt ? formatDate(b.endsAt, lang) : '…'}`
                    : t('ad.permanent')}{' '}
                  · {t('ad.position', { n: i + 1 })}
                  {b.link ? ` · ${t(`ad.linkType.${b.link.type}`)}: ${b.link.value}` : ''}
                </span>
                <span className="text-text-3 text-[13px]">
                  {t('ad.stats', { views: b.views, clicks: b.clicks })}
                  {b.views > 0
                    ? ` ${t('ad.ctr', { pct: ((b.clicks / b.views) * 100).toFixed(1).replace('.', ',') })}`
                    : ''}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={i === 0 || reorder.isPending}
                  onClick={() => move(i, -1)}
                  aria-label={t('ad.moveUp')}
                  title={t('ad.moveUp')}
                >
                  ↑
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={i === banners.length - 1 || reorder.isPending}
                  onClick={() => move(i, 1)}
                  aria-label={t('ad.moveDown')}
                  title={t('ad.moveDown')}
                >
                  ↓
                </Button>
                <Button size="sm" variant="outline" onClick={() => onEdit(b)}>
                  {t('ad.edit')}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-on-error-muted"
                  onClick={() => setDeleting(b)}
                >
                  {t('ad.delete')}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t('ad.delete')}
        width={440}
      >
        <p className="m-0">{t('ad.deleteBannerConfirm')}</p>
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

/** ISO → <input type="datetime-local"> qiymati (mahalliy vaqt). */
const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

function BannerForm({ banner, onDone }: { banner: AdminBanner | null; onDone: () => void }) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const fileId = useId();
  const [image, setImage] = useState<ApiImage | null>(banner?.image ?? null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [title, setTitle] = useState(banner?.title ?? '');
  const [subtitle, setSubtitle] = useState(banner?.subtitle ?? '');
  const [badge, setBadge] = useState(banner?.badge ?? '');
  const [placement, setPlacement] = useState<BannerPlacement>(banner?.placement ?? 'home_hero');
  const [linkType, setLinkType] = useState<BannerLinkType | ''>(banner?.link?.type ?? '');
  const [linkValue, setLinkValue] = useState(banner?.link?.value ?? '');
  const [startsAt, setStartsAt] = useState(toLocalInput(banner?.startsAt ?? null));
  const [endsAt, setEndsAt] = useState(toLocalInput(banner?.endsAt ?? null));
  const [active, setActive] = useState(banner ? banner.status === 'active' : true);
  const [errors, setErrors] = useState<{ image?: string; link?: string }>({});

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    if (!TYPES.includes(file.type))
      return setUploadError(t('fp.imageBadType', { name: file.name }));
    if (file.size > MAX_BYTES) return setUploadError(t('fp.imageTooBig', { name: file.name }));
    setUploading(true);
    try {
      const up = await uploadFile(api, file, 'banner');
      setImage({ id: up.id, url: up.url, sizes: up.sizes });
      setErrors((e) => ({ ...e, image: undefined }));
    } catch (e) {
      setUploadError(errorText(e, t));
    } finally {
      setUploading(false);
    }
  };

  const save = useMutation({
    mutationFn: () => {
      const body: BannerInput = {
        title: title.trim() || null,
        subtitle: subtitle.trim(),
        badge: badge.trim(),
        imageFileId: image!.id,
        linkType: linkType || null,
        linkValue: linkType ? linkValue.trim() : null,
        placement,
        startsAt: fromLocalInput(startsAt),
        endsAt: fromLocalInput(endsAt),
        status: active ? 'active' : 'draft',
      };
      return banner ? updateBanner(api, banner.id, body) : createBanner(api, body);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-banners'] });
      toast({ message: t('ad.saved'), tone: 'success' });
      onDone();
    },
  });
  useReportProgress(save.isPending || uploading);

  return (
    <form
      noValidate
      className="flex flex-col gap-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        const next: typeof errors = {};
        if (!image) next.image = t('ad.bannerImageRequired');
        if (linkType && !linkValue.trim()) next.link = t('ad.linkValueRequired');
        setErrors(next);
        if (Object.keys(next).length === 0) save.mutate();
      }}
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-text-2 text-[13px] font-bold">{t('ad.bannerImage')}</span>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-element bg-surface relative flex aspect-[16/9] w-[240px] items-center justify-center overflow-hidden">
            {image ? (
              <ApiImg image={image} alt="" sizes="240px" className="size-full object-cover" />
            ) : null}
            {uploading ? <Spinner /> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={fileId}
              className={cx(
                'bg-accent-muted text-on-accent-muted inline-flex h-9 cursor-pointer items-center rounded-full px-3.5 text-[14px] font-semibold focus-within:shadow-[0_0_0_2px_var(--color-accent)]',
                uploading && 'pointer-events-none opacity-60',
              )}
            >
              {uploading ? t('ad.uploading') : image ? t('ad.replace') : t('ad.upload')}
              <input
                id={fileId}
                type="file"
                accept={TYPES.join(',')}
                className="sr-only"
                onChange={(e) => {
                  void pick(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
            <span className="text-text-3 text-[12px]">{t('ad.bannerImageHint')}</span>
          </div>
        </div>
        {errors.image || uploadError ? (
          <span role="alert" className="text-on-error-muted text-[13px] font-semibold">
            {errors.image ?? uploadError}
          </span>
        ) : null}
      </div>

      <FormField label={t('ad.bannerTitle')} hint={t('ad.bannerTitleHint')}>
        {(c) => (
          <Input {...c} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
        )}
      </FormField>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField label={t('ad.bannerSubtitle')}>
          {(c) => (
            <Input
              {...c}
              value={subtitle}
              maxLength={255}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          )}
        </FormField>
        <FormField label={t('ad.bannerBadge')}>
          {(c) => (
            <Input {...c} value={badge} maxLength={50} onChange={(e) => setBadge(e.target.value)} />
          )}
        </FormField>
      </div>
      <FormField label={t('ad.placementLabel')}>
        {(c) => (
          <select
            {...c}
            value={placement}
            onChange={(e) => setPlacement(e.target.value as BannerPlacement)}
            className={SELECT}
          >
            {PLACEMENTS.map((p) => (
              <option key={p} value={p}>
                {t(`ad.placement.${p}`)}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <div className="grid gap-3.5 sm:grid-cols-[200px_1fr]">
        <FormField label={t('ad.link')}>
          {(c) => (
            <select
              {...c}
              value={linkType}
              onChange={(e) => setLinkType(e.target.value as BannerLinkType | '')}
              className={SELECT}
            >
              <option value="">{t('ad.linkNone')}</option>
              {LINK_TYPES.map((l) => (
                <option key={l} value={l}>
                  {t(`ad.linkType.${l}`)}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label={t('ad.linkValue')} error={errors.link}>
          {(c) => (
            <Input
              {...c}
              value={linkValue}
              disabled={!linkType}
              maxLength={512}
              invalid={!!errors.link}
              onChange={(e) => setLinkValue(e.target.value)}
            />
          )}
        </FormField>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField label={t('ad.startsAt')}>
          {(c) => (
            <Input
              {...c}
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          )}
        </FormField>
        <FormField label={t('ad.endsAt')}>
          {(c) => (
            <Input
              {...c}
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          )}
        </FormField>
      </div>
      <div className="flex items-center gap-3">
        <Switch checked={active} onChange={setActive} label={t('ad.publish')} />
        <span className="text-[15px] font-semibold">{t('ad.publish')}</span>
      </div>
      {save.error ? <Alert>{errorText(save.error, t)}</Alert> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          {t('ad.cancel')}
        </Button>
        <Button type="submit" loading={save.isPending} disabled={uploading}>
          {t('ad.save')}
        </Button>
      </div>
    </form>
  );
}
