'use client';

import { addFavorite, addToCart, getFavorites, removeFavorite } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { useToast } from '@zavoddan/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { routes } from '@/lib/links';

/** Saralanganlar to‘plami (faqat kirgan foydalanuvchi uchun). */
export function useFavoriteIds(): Set<string> {
  const { status, api } = useAuth();
  const { data } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => getFavorites(api),
    enabled: status === 'authenticated',
  });
  return useMemo(() => new Set(data?.map((f) => f.variantId)), [data]);
}

export function useProductActions() {
  const { t } = useI18n();
  const { status, api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  const requireLogin = () => {
    router.push(`${routes.login}?next=${encodeURIComponent(pathname ?? '/')}`);
  };

  const cart = useMutation({
    mutationFn: ({ variantId, qty }: { variantId: string; qty: number }) =>
      addToCart(api, variantId, qty),
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
      toast({
        message: t('shop.addedToCart'),
        action: (
          <a href={routes.cart} className="font-bold text-[#9FE0B8]">
            {t('shop.goToCart')}
          </a>
        ),
      });
    },
    onError: (e) => toast({ message: errorText(e, t), tone: 'error' }),
  });

  const favorite = useMutation({
    mutationFn: async ({ variantId, on }: { variantId: string; on: boolean }) => {
      if (on) await addFavorite(api, variantId);
      else await removeFavorite(api, variantId);
      return on;
    },
    onSuccess: (on) => {
      void queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast({ message: on ? t('shop.addedToFavorites') : t('shop.removedFromFavorites') });
    },
    onError: (e) => toast({ message: errorText(e, t), tone: 'error' }),
  });

  return {
    addToCart: (variantId: string, qty = 1) => cart.mutate({ variantId, qty }),
    addingVariant: cart.isPending ? (cart.variables?.variantId ?? null) : null,
    requireLogin,
    toggleFavorite: (variantId: string, on: boolean) => {
      if (status !== 'authenticated') return requireLogin();
      favorite.mutate({ variantId, on });
    },
  };
}
