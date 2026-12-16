'use client';

import {
  createFactoryProduct,
  getFactoryProduct,
  isApiError,
  submitFactoryProduct,
  updateFactoryProduct,
  withdrawFactoryProduct,
  type Category,
  type FactoryProduct,
  type ProductInput,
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
import { formatDate, formatMoney } from '@zavoddan/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { ImageUploader, type UploadedImage } from './ImageUploader';
import { PermissionRequestCard } from './ProductsList';
import { MIN_IMAGES, PRODUCT_BADGE } from './status';

interface VariantRow {
  key: string;
  id?: string;
  name: string;
  price: string; // so‘m
  stock: string;
  sku: string;
  barcode: string;
  weight: string;
}

interface AttrRow {
  key: string;
  k: string;
  v: string;
}

const uid = () => crypto.randomUUID();
const digits = (s: string) => s.replace(/\D/g, '');
const emptyVariant = (): VariantRow => ({
  key: uid(),
  name: '',
  price: '',
  stock: '',
  sku: '',
  barcode: '',
  weight: '',
});

/** Faqat ichki bo‘limi yo‘q (oxirgi) kategoriyalar — «Oziq-ovqat › Yog‘lar» (6.1). */
function leafCategories(
  tree: Category[],
  lang: 'uz' | 'ru',
  prefix = '',
): { id: string; label: string }[] {
  return tree.flatMap((c) => {
    const label = prefix + (lang === 'ru' ? c.nameRu : c.nameUz);
    return c.children.length
      ? leafCategories(c.children, lang, `${label} › `)
      : [{ id: c.id, label }];
  });
}

export function ProductFormPage({ id }: { id?: string }) {
  const { api } = useAuth();
  const { t } = useI18n();
  const q = useQuery({
    queryKey: ['factory-product', id],
    queryFn: () => getFactoryProduct(api, id!),
    enabled: Boolean(id),
  });
  if (!id) return <ProductForm />;
  if (q.isPending) return <Skeleton className="rounded-page h-96" />;
  if (q.isError)
    return <StateCard icon="alert" tone="error" title={errorText(q.error, t)} headingLevel={1} />;
  return <ProductForm key={q.data.id} product={q.data} />;
}

/** Yangi mahsulot / tahrirlash (dizayn: «Zavod: yangi mahsulot → adminga yuborish»). */
function ProductForm({ product }: { product?: FactoryProduct }) {
  const { t, lang } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: async () => ((await api.GET('/api/v1/categories')).data ?? []) as Category[],
  });
  const leaves = useMemo(
    () => leafCategories(categories.data ?? [], lang),
    [categories.data, lang],
  );

  const status = product?.status ?? 'draft';
  const inReview = status === 'review' || product?.pendingChanges?.state === 'review';
  const readOnly = inReview || status === 'rejected' || status === 'archived';
  const isDraft = status === 'draft';

  const [categoryId, setCategoryId] = useState(product?.categoryId ?? '');
  const [nameUz, setNameUz] = useState(product?.nameUz ?? '');
  const [nameRu, setNameRu] = useState(product?.nameRu ?? '');
  const [descUz, setDescUz] = useState(product?.descriptionUz ?? '');
  const [descRu, setDescRu] = useState(product?.descriptionRu ?? '');
  const [attrs, setAttrs] = useState<AttrRow[]>(() =>
    Object.entries(product?.attributes ?? {}).map(([k, v]) => ({ key: uid(), k, v: String(v) })),
  );
  const [images, setImages] = useState<UploadedImage[]>(() =>
    (product?.images ?? []).map((image) => ({ id: image.id, image })),
  );
  const [variants, setVariants] = useState<VariantRow[]>(() =>
    product?.variants.length
      ? product.variants.map((v) => ({
          key: v.id,
          id: v.id,
          name: v.name,
          price: formatMoney(v.factoryPrice, { currency: false }),
          stock: String(v.stockQty),
          sku: v.sku ?? '',
          barcode: v.barcode ?? '',
          weight: v.weightG ? String(v.weightG) : '',
        }))
      : [emptyVariant()],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<ReactNode>(null);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [saving, setSaving] = useState<'draft' | 'submit' | 'withdraw' | null>(null);
  useReportProgress(saving !== null);

  const validate = () => {
    const e: Record<string, string> = {};
    const req = t('fp.required');
    if (!categoryId) e.category = req;
    if (!nameUz.trim()) e.nameUz = req;
    if (!nameRu.trim()) e.nameRu = req;
    variants.forEach((v) => {
      if (!v.name.trim()) e[`v-${v.key}-name`] = req;
      if (!Number(digits(v.price))) e[`v-${v.key}-price`] = req;
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const body = (): ProductInput => ({
    categoryId,
    nameUz: nameUz.trim(),
    nameRu: nameRu.trim(),
    descriptionUz: descUz.trim() || undefined,
    descriptionRu: descRu.trim() || undefined,
    attributes: Object.fromEntries(
      attrs.filter((a) => a.k.trim() && a.v.trim()).map((a) => [a.k.trim(), a.v.trim()]),
    ),
    imageFileIds: images.map((i) => i.id),
    variants: variants.map((v) => ({
      ...(v.id ? { id: v.id } : {}),
      name: v.name.trim(),
      factoryPrice: Number(digits(v.price)) * 100, // so‘m → tiyin (2.1)
      // Qoldiq faqat qoralamada beriladi; faol mahsulotda — «Qoldiqlar» orqali (6.2).
      ...(isDraft && digits(v.stock) ? { stockQty: Number(digits(v.stock)) } : {}),
      ...(v.sku.trim() ? { sku: v.sku.trim() } : {}),
      ...(v.barcode.trim() ? { barcode: v.barcode.trim() } : {}),
      ...(digits(v.weight) ? { weightG: Number(digits(v.weight)) } : {}),
    })),
  });

  const handleError = (e: unknown) => {
    if (isApiError(e) && e.code === 'PRODUCT_SUBMIT_DISABLED') {
      setNeedsPermission(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (isApiError(e) && e.code === 'PRODUCT_INCOMPLETE') {
      const missing = (e.details as { missing?: string[] } | undefined)?.missing ?? [];
      const human = missing.map((m) =>
        m.startsWith('images')
          ? t('fp.missingImages', { n: MIN_IMAGES })
          : m === 'nameUz'
            ? t('fp.nameUz')
            : m === 'nameRu'
              ? t('fp.nameRu')
              : m,
      );
      return setError(t('fp.missing', { list: human.join(', ') }));
    }
    setError(errorText(e, t));
  };

  const save = async (mode: 'draft' | 'submit') => {
    setError(null);
    setNeedsPermission(false);
    if (!validate()) return;
    setSaving(mode);
    try {
      const id = product
        ? ((await updateFactoryProduct(api, product.id, body())).id ?? product.id)
        : (await createFactoryProduct(api, body())).id;
      if (mode === 'submit') await submitFactoryProduct(api, id);
      void queryClient.invalidateQueries({ queryKey: ['factory-products'] });
      void queryClient.invalidateQueries({ queryKey: ['factory-product', id] });
      toast({ message: mode === 'submit' ? t('fp.submitted') : t('fp.saved'), tone: 'success' });
      if (!product) router.replace(`/products/${id}`);
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(null);
    }
  };

  const withdraw = async () => {
    if (!product) return;
    setSaving('withdraw');
    try {
      await withdrawFactoryProduct(api, product.id);
      void queryClient.invalidateQueries({ queryKey: ['factory-product', product.id] });
      void queryClient.invalidateQueries({ queryKey: ['factory-products'] });
      toast({ message: t('fp.withdrawn') });
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(null);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void save('submit');
  };

  const setVariant = (key: string, patch: Partial<VariantRow>) =>
    setVariants((vs) => vs.map((v) => (v.key === key ? { ...v, ...patch } : v)));

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 md:gap-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[240px] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="m-0 text-[22px] font-extrabold tracking-[-0.02em] md:text-[28px]">
              {product ? t('fp.formEdit') : t('fp.formNew')}
            </h1>
            {product ? (
              <Badge color={PRODUCT_BADGE[status]}>{t(`fp.status.${status}`)}</Badge>
            ) : null}
          </div>
          <p className="text-text-2 m-0 mt-1 text-[14px]">{t('fp.formFlow')}</p>
        </div>
        {readOnly ? (
          inReview ? (
            <Button variant="outline" loading={saving === 'withdraw'} onClick={withdraw}>
              {t('fp.withdraw')}
            </Button>
          ) : null
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              loading={saving === 'draft'}
              disabled={saving !== null}
              onClick={() => void save('draft')}
            >
              {t('fp.saveDraft')}
            </Button>
            <Button type="submit" loading={saving === 'submit'} disabled={saving !== null}>
              {t('fp.submit')}
            </Button>
          </div>
        )}
      </div>

      <ol className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-[14px] font-semibold">
        {[t('fp.flow1'), t('fp.flow2'), t('fp.flow3')].map((label, i) => {
          const step = inReview ? 1 : status === 'active' && !product?.pendingChanges ? 2 : 0;
          return (
            <li
              key={label}
              aria-current={i === step ? 'step' : undefined}
              className={cx('flex items-center gap-2', i <= step ? 'text-text-1' : 'text-text-3')}
            >
              <span
                className={cx(
                  'flex size-7 items-center justify-center rounded-full text-[13px]',
                  i < step
                    ? 'bg-accent text-white'
                    : i === step
                      ? 'bg-card text-on-accent-muted shadow-[inset_0_0_0_2px_var(--color-accent)]'
                      : 'bg-card shadow-[inset_0_0_0_1px_var(--color-border-emph)]',
                )}
              >
                {i < step ? '✓' : i + 1}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      {product?.lastModeration?.comment ? (
        <Alert tone="warning">
          <strong>{t('fp.moderation')}</strong> · {formatDate(product.lastModeration.at, lang)}:{' '}
          {product.lastModeration.comment}
        </Alert>
      ) : null}
      {inReview ? (
        <Alert tone="info">{t('fp.inReview')}</Alert>
      ) : status === 'rejected' || status === 'archived' ? (
        <Alert tone="info">{t('fp.notEditable')}</Alert>
      ) : status === 'active' ? (
        <Alert tone="info">{t('fp.activeNote')}</Alert>
      ) : null}
      {error ? <Alert>{error}</Alert> : null}
      {/* Forma ustida — kiritilgan ma'lumot saqlanadi, ruxsatdan keyin qayta saqlash kifoya. */}
      {needsPermission ? <PermissionRequestCard /> : null}

      <fieldset disabled={readOnly} className="m-0 flex flex-col gap-4 border-0 p-0 md:gap-5">
        <Section title={t('fp.basics')}>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
            <FormField label={t('fp.nameUz')} error={errors.nameUz}>
              {(c) => (
                <Input
                  {...c}
                  invalid={Boolean(errors.nameUz)}
                  value={nameUz}
                  maxLength={255}
                  onChange={(e) => setNameUz(e.target.value)}
                />
              )}
            </FormField>
            <FormField label={t('fp.nameRu')} error={errors.nameRu}>
              {(c) => (
                <Input
                  {...c}
                  invalid={Boolean(errors.nameRu)}
                  value={nameRu}
                  maxLength={255}
                  onChange={(e) => setNameRu(e.target.value)}
                />
              )}
            </FormField>
            <FormField label={t('fp.category')} error={errors.category} className="sm:col-span-2">
              {(c) => (
                <select
                  {...c}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className={cx(
                    'rounded-element bg-card h-11 w-full cursor-pointer border-0 px-3 text-[15px] shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]',
                    errors.category && 'shadow-[inset_0_0_0_2px_var(--color-on-error-muted)]',
                  )}
                >
                  <option value="">{t('fp.categoryPick')}</option>
                  {leaves.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <TextArea label={t('fp.descUz')} value={descUz} onChange={setDescUz} />
            <TextArea label={t('fp.descRu')} value={descRu} onChange={setDescRu} />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-text-2 text-[13px] font-bold">{t('fp.attributes')}</span>
            {attrs.map((a) => (
              <div key={a.key} className="flex flex-wrap items-center gap-2">
                <input
                  aria-label={t('fp.attrKey')}
                  placeholder={t('fp.attrKey')}
                  value={a.k}
                  onChange={(e) =>
                    setAttrs((xs) =>
                      xs.map((x) => (x.key === a.key ? { ...x, k: e.target.value } : x)),
                    )
                  }
                  className={inputCls('min-w-[160px] flex-1')}
                />
                <input
                  aria-label={t('fp.attrValue')}
                  placeholder={t('fp.attrValue')}
                  value={a.v}
                  onChange={(e) =>
                    setAttrs((xs) =>
                      xs.map((x) => (x.key === a.key ? { ...x, v: e.target.value } : x)),
                    )
                  }
                  className={inputCls('min-w-[160px] flex-1')}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-on-error-muted"
                  onClick={() => setAttrs((xs) => xs.filter((x) => x.key !== a.key))}
                >
                  {t('fp.remove')}
                </Button>
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="text-accent self-start"
              onClick={() => setAttrs((xs) => [...xs, { key: uid(), k: '', v: '' }])}
            >
              {t('fp.addAttr')}
            </Button>
          </div>
        </Section>

        <Section title={t('fp.images')} hint={t('fp.imagesHint', { n: MIN_IMAGES })}>
          <ImageUploader value={images} onChange={setImages} min={MIN_IMAGES} disabled={readOnly} />
        </Section>

        <Section title={t('fp.variants')} hint={t('fp.variantsHint')}>
          <div className="flex flex-col gap-3">
            {variants.map((v, i) => (
              <div
                key={v.key}
                className="rounded-element bg-surface grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] items-end gap-2.5 p-3"
              >
                <FormField label={t('fp.variantName')} error={errors[`v-${v.key}-name`]}>
                  {(c) => (
                    <Input
                      {...c}
                      invalid={Boolean(errors[`v-${v.key}-name`])}
                      value={v.name}
                      maxLength={100}
                      onChange={(e) => setVariant(v.key, { name: e.target.value })}
                    />
                  )}
                </FormField>
                <FormField label={t('fp.factoryPrice')} error={errors[`v-${v.key}-price`]}>
                  {(c) => (
                    <Input
                      {...c}
                      inputMode="numeric"
                      invalid={Boolean(errors[`v-${v.key}-price`])}
                      value={v.price}
                      onChange={(e) =>
                        setVariant(v.key, {
                          price: digits(e.target.value)
                            ? formatMoney(Number(digits(e.target.value).slice(0, 10)) * 100, {
                                currency: false,
                              })
                            : '',
                        })
                      }
                    />
                  )}
                </FormField>
                {isDraft ? (
                  <FormField label={t('fp.initialStock')}>
                    {(c) => (
                      <Input
                        {...c}
                        inputMode="numeric"
                        value={v.stock}
                        onChange={(e) =>
                          setVariant(v.key, { stock: digits(e.target.value).slice(0, 7) })
                        }
                      />
                    )}
                  </FormField>
                ) : null}
                <FormField label={t('fp.sku')}>
                  {(c) => (
                    <Input
                      {...c}
                      value={v.sku}
                      maxLength={64}
                      onChange={(e) => setVariant(v.key, { sku: e.target.value })}
                    />
                  )}
                </FormField>
                <FormField label={t('fp.barcode')}>
                  {(c) => (
                    <Input
                      {...c}
                      inputMode="numeric"
                      value={v.barcode}
                      maxLength={32}
                      onChange={(e) => setVariant(v.key, { barcode: e.target.value })}
                    />
                  )}
                </FormField>
                <FormField label={t('fp.weight')}>
                  {(c) => (
                    <Input
                      {...c}
                      inputMode="numeric"
                      value={v.weight}
                      onChange={(e) =>
                        setVariant(v.key, { weight: digits(e.target.value).slice(0, 7) })
                      }
                    />
                  )}
                </FormField>
                {variants.length > 1 && !readOnly ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-on-error-muted"
                    aria-label={`${t('fp.remove')}: ${v.name || i + 1}`}
                    onClick={() => setVariants((vs) => vs.filter((x) => x.key !== v.key))}
                  >
                    {t('fp.remove')}
                  </Button>
                ) : null}
              </div>
            ))}
            {readOnly ? null : (
              <Button
                variant="ghost"
                size="sm"
                className="text-accent self-start"
                onClick={() => setVariants((vs) => [...vs, emptyVariant()])}
              >
                {t('fp.addVariant')}
              </Button>
            )}
          </div>
        </Section>
      </fieldset>
    </form>
  );
}

const inputCls = (extra?: string) =>
  cx(
    'h-11 rounded-element border-0 bg-card px-3.5 text-[15px] shadow-[inset_0_0_0_1px_var(--color-border-emph)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-accent)]',
    extra,
  );

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="text-text-2 flex flex-col gap-1.5 text-[13px] font-bold sm:col-span-2">
      {label}
      <textarea
        value={value}
        maxLength={5000}
        onChange={(e) => onChange(e.target.value)}
        className={cx(inputCls('text-text-1 min-h-24 resize-y py-3 font-normal'), 'h-auto')}
      />
    </label>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-container bg-card flex flex-col gap-4 p-4 md:p-6">
      <h2 className="m-0 text-[18px] font-extrabold">
        {title}
        {hint ? <span className="text-text-2 ml-2 text-[13px] font-semibold">· {hint}</span> : null}
      </h2>
      {children}
    </section>
  );
}
