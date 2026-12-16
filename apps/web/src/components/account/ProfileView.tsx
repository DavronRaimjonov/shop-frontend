'use client';

import { updateMe, type Me } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { Alert, Button, FormField, Input, Skeleton, useToast } from '@zavoddan/ui';
import { formatPhone } from '@zavoddan/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

/** Shaxsiy ma'lumotlar: ism, familiya (PATCH /me). Telefon — faqat ko‘rish uchun. */
export function ProfileView() {
  const { me } = useAuth();
  // Boshlang‘ich qiymatlar /me dan — u kelguncha skelet.
  if (!me) return <Skeleton className="rounded-page h-64" />;
  return <ProfileForm key={me.id} me={me} />;
}

function ProfileForm({ me }: { me: Me }) {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [firstName, setFirstName] = useState(me.firstName ?? '');
  const [lastName, setLastName] = useState(me.lastName ?? '');

  const save = useMutation({
    mutationFn: () => updateMe(api, { firstName: firstName.trim(), lastName: lastName.trim() }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['me'] });
      toast({ message: t('account.saved'), tone: 'success' });
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate();
  };

  return (
    <form onSubmit={submit} className="rounded-page bg-card flex flex-col gap-4 p-5 md:p-6">
      <h1 className="m-0 text-[22px] font-extrabold">{t('account.profile')}</h1>
      <div className="grid max-w-[560px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        <FormField label={t('account.firstName')}>
          {(c) => (
            <Input
              {...c}
              value={firstName}
              maxLength={100}
              autoComplete="given-name"
              onChange={(e) => setFirstName(e.target.value)}
            />
          )}
        </FormField>
        <FormField label={t('account.lastName')}>
          {(c) => (
            <Input
              {...c}
              value={lastName}
              maxLength={100}
              autoComplete="family-name"
              onChange={(e) => setLastName(e.target.value)}
            />
          )}
        </FormField>
      </div>
      {me.phone ? (
        <p className="text-text-2 m-0 text-[14px]">
          {t('home.phone')}: <strong className="text-text-1">{formatPhone(me.phone)}</strong>
        </p>
      ) : null}
      {save.error ? <Alert>{errorText(save.error, t)}</Alert> : null}
      <Button type="submit" loading={save.isPending} className="self-start">
        {t('account.save')}
      </Button>
    </form>
  );
}
