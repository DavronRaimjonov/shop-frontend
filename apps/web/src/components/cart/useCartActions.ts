'use client';

import { addFavorite, removeCartItem, updateCartItem, type Cart } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { useToast } from '@zavoddan/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useProductActions } from '@/components/catalog/useProductActions';

const isCart = (v: unknown): v is Cart => typeof v === 'object' && v !== null && 'groups' in v;

const CART_KEY = ['cart'];
/** Savat so‘rovlari bitta navbatda (TanStack scope) — javoblar tartibi aralashmaydi. */
const SCOPE = { id: 'cart' };
const MUTATION_KEY = ['cart-mutation'];

type Op = { variantId: string; remove?: boolean; isSelected?: boolean; qty?: number };

/**
 * Optimistik ko‘rinish: belgi, miqdor va o‘chirish darhol ko‘rinadi. Summalarni frontend
 * hisoblamaydi — ular backend javobi kelganda yangilanadi.
 */
function applyOps(cart: Cart, ops: Op[]): Cart {
  const byId = new Map(ops.map((o) => [o.variantId, o]));
  return {
    ...cart,
    groups: cart.groups
      .map((g) => ({
        ...g,
        items: g.items
          .filter((i) => !byId.get(i.variantId)?.remove)
          .map((i) => {
            const op = byId.get(i.variantId);
            if (!op) return i;
            return {
              ...i,
              ...(op.isSelected !== undefined && { isSelected: op.isSelected }),
              ...(op.qty !== undefined && { qty: op.qty }),
            };
          }),
      }))
      .filter((g) => g.items.length > 0),
  };
}

/** Savat amallari. Har javob — yangilangan savat (frontend hech narsani hisoblamaydi). */
export function useCartActions() {
  const { t } = useI18n();
  const { status, api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { requireLogin } = useProductActions();

  const optimistic = async (ops: Op[]) => {
    await queryClient.cancelQueries({ queryKey: CART_KEY });
    const previous = queryClient.getQueryData<Cart>(CART_KEY);
    if (previous) queryClient.setQueryData<Cart>(CART_KEY, applyOps(previous, ops));
    return { previous };
  };

  const settle = (result: unknown) => {
    // Navbatda yana so‘rov bo‘lsa — oraliq javob bilan optimistik holatni ustidan yozmaymiz.
    if (queryClient.isMutating({ mutationKey: MUTATION_KEY }) > 1) return;
    if (isCart(result)) queryClient.setQueryData(CART_KEY, result);
    else void queryClient.invalidateQueries({ queryKey: CART_KEY });
  };

  const rollback = (e: unknown, _ops: unknown, ctx: { previous?: Cart } | undefined) => {
    if (ctx?.previous) queryClient.setQueryData(CART_KEY, ctx.previous);
    toast({ message: errorText(e, t), tone: 'error' });
    void queryClient.invalidateQueries({ queryKey: CART_KEY });
  };

  const run = useMutation({
    mutationKey: MUTATION_KEY,
    scope: SCOPE,
    mutationFn: async (ops: Op[]) => {
      let last: unknown;
      // Bulk endpoint yo‘q — ketma-ket.
      for (const op of ops) {
        last = op.remove
          ? await removeCartItem(api, op.variantId)
          : await updateCartItem(api, op.variantId, {
              ...(op.qty !== undefined && { qty: op.qty }),
              ...(op.isSelected !== undefined && { isSelected: op.isSelected }),
            });
      }
      return last;
    },
    onMutate: optimistic,
    onSuccess: (result, ops) => {
      settle(result);
      if (ops.length === 1 && ops[0]?.remove) toast({ message: t('cart.removed') });
    },
    onError: rollback,
  });

  const toFavorites = useMutation({
    mutationKey: MUTATION_KEY,
    scope: SCOPE,
    mutationFn: async (variantId: string) => {
      await addFavorite(api, variantId);
      return removeCartItem(api, variantId);
    },
    onMutate: (variantId) => optimistic([{ variantId, remove: true }]),
    onSuccess: (r) => {
      settle(r);
      void queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast({ message: t('cart.movedToFavorites') });
    },
    onError: rollback,
  });

  const mutate = (ops: Op[]) => run.mutate(ops);

  return {
    setQty: (variantId: string, qty: number) => mutate([{ variantId, qty }]),
    setSelected: (variantId: string, isSelected: boolean) => mutate([{ variantId, isSelected }]),
    setAllSelected: (variantIds: string[], isSelected: boolean) =>
      mutate(variantIds.map((variantId) => ({ variantId, isSelected }))),
    removeMany: (variantIds: string[]) =>
      mutate(variantIds.map((variantId) => ({ variantId, remove: true }))),
    remove: (variantId: string) => mutate([{ variantId, remove: true }]),
    moveToFavorites: (variantId: string) => {
      if (status !== 'authenticated') return requireLogin();
      toFavorites.mutate(variantId);
    },
  };
}
