'use client';

import { uploadFile, type ApiImage } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import {
  ApiImg,
  Badge,
  cx,
  FOCUS_RING,
  Icon,
  Spinner,
  useReportProgress,
  useToast,
} from '@zavoddan/ui';
import { useId, useState, type ChangeEvent } from 'react';

const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export interface UploadedImage {
  id: string;
  image: ApiImage;
}

/** Mahsulot rasmlari: tanlash → presign → S3 → complete (4-bo‘lim). Birinchisi — asosiy. */
export function ImageUploader({
  value,
  onChange,
  min,
  disabled,
}: {
  value: UploadedImage[];
  onChange: (next: UploadedImage[]) => void;
  min: number;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const inputId = useId();
  const [uploading, setUploading] = useState(0);
  useReportProgress(uploading > 0);

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = '';
    const ok = files.filter((f) => {
      if (!TYPES.includes(f.type)) {
        toast({ message: t('fp.imageBadType', { name: f.name }), tone: 'error' });
        return false;
      }
      if (f.size > MAX_BYTES) {
        toast({ message: t('fp.imageTooBig', { name: f.name }), tone: 'error' });
        return false;
      }
      return true;
    });
    if (ok.length === 0) return;
    setUploading((n) => n + ok.length);
    const added: UploadedImage[] = [];
    for (const f of ok) {
      try {
        const r = await uploadFile(api, f, 'product_image');
        added.push({ id: r.id, image: { id: r.id, url: r.url, sizes: r.sizes } });
      } catch (err) {
        toast({ message: `${f.name}: ${errorText(err, t)}`, tone: 'error' });
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (added.length) onChange([...value, ...added]);
  };

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2.5">
      {value.map((img, i) => (
        <div
          key={img.id}
          className="rounded-element bg-surface relative aspect-square overflow-hidden"
        >
          <ApiImg image={img.image} sizes="120px" className="size-full object-cover" />
          {i === 0 ? (
            <Badge color="green" className="absolute top-1.5 left-1.5">
              {t('fp.mainImage')}
            </Badge>
          ) : null}
          {disabled ? null : (
            <button
              type="button"
              aria-label={`${t('fp.remove')}: ${i + 1}`}
              onClick={() => onChange(value.filter((x) => x.id !== img.id))}
              className={cx(
                'bg-card shadow-low absolute top-1 right-1 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-0 text-[18px]',
                FOCUS_RING,
              )}
            >
              ×
            </button>
          )}
        </div>
      ))}
      {Array.from({ length: uploading }, (_, i) => (
        <div
          key={`up-${i}`}
          className="rounded-element bg-surface text-text-2 flex aspect-square flex-col items-center justify-center gap-1 text-[12px]"
        >
          <Spinner className="text-accent" />
          {t('fp.uploading')}
        </div>
      ))}
      {disabled ? null : (
        <label
          htmlFor={inputId}
          className="rounded-element border-border-emph bg-surface text-text-2 focus-within:outline-accent flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed p-2 text-center text-[12px] focus-within:outline-2"
        >
          <Icon name="box" size={22} />
          <span className="text-text-1 font-semibold">{t('fp.addImage')}</span>
          {t('fp.imageTypes')}
          <input
            id={inputId}
            type="file"
            accept={TYPES.join(',')}
            multiple
            onChange={onFiles}
            className="sr-only"
          />
        </label>
      )}
      {value.length < min ? (
        <p className="text-text-2 col-span-full m-0 text-[13px]">
          {t('fp.imagesHint', { n: min })}
        </p>
      ) : null}
    </div>
  );
}
