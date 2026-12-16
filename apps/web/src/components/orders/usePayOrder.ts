'use client';

import { isApiError, payOrder, type OrderDetail } from '@zavoddan/api';
import { useAuth } from '@zavoddan/auth';
import { errorText } from '@zavoddan/auth/ui';
import { useI18n } from '@zavoddan/i18n';
import { useReportProgress, useToast } from '@zavoddan/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { openPaymentUrl } from '@/lib/payment';

/** Karta buyurtmasini to‘lash: havola `redirectUrl` dan yoki `POST /orders/{id}/pay` dan. */
export function usePayOrder() {
  const { t } = useI18n();
  const { api } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const m = useMutation({
    mutationFn: async (order: Pick<OrderDetail, 'id'> & { redirectUrl?: string | null }) =>
      order.redirectUrl ?? (await payOrder(api, order.id)).url,
    onSuccess: (url, order) => {
      if (!openPaymentUrl(url)) {
        // Mini App’da qoldik — qaytganda holat yangilansin.
        void queryClient.invalidateQueries({ queryKey: ['order', order.id] });
      }
    },
    onError: (e, order) => {
      // 409 ORDER_NOT_PAYABLE — buyurtma holati o‘zgargan: qayta yuklaymiz.
      if (isApiError(e) && e.code === 'ORDER_NOT_PAYABLE') {
        void queryClient.invalidateQueries({ queryKey: ['order', order.id] });
        void queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
      toast({ message: errorText(e, t), tone: 'error' });
    },
  });
  useReportProgress(m.isPending);
  return m;
}
