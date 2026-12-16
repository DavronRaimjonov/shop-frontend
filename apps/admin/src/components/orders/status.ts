import type { OrderStatus, PaymentMethod, ShipmentStatus } from '@zavoddan/api';
import type { MessageKey } from '@zavoddan/i18n';
import type { BadgeColor } from '@zavoddan/ui';

export type OrderTab = OrderStatus | 'all' | 'overdue';

/** «Hammasi», har bir holat va oxirida «Muddati o‘tgan» (7.4). */
export const ORDER_TABS: OrderTab[] = [
  'all',
  'created',
  'confirmed',
  'paid',
  'in_progress',
  'completed',
  'cancelled',
  'overdue',
];

export const ORDER_BADGE: Record<OrderStatus, BadgeColor> = {
  created: 'yellow',
  confirmed: 'blue',
  paid: 'blue',
  in_progress: 'blue',
  completed: 'green',
  cancelled: 'red',
};

export const SHIPMENT_BADGE: Record<ShipmentStatus, BadgeColor> = {
  new: 'yellow',
  accepted: 'blue',
  ready: 'blue',
  shipped: 'blue',
  delivered: 'green',
  cancelled: 'red',
};

/** Backend SHIPMENT_TRANSITIONS bilan bir xil: admin ham shu tartibda o‘tkazadi. */
export const SHIPMENT_NEXT: Record<ShipmentStatus, ShipmentStatus[]> = {
  new: ['accepted', 'cancelled'],
  accepted: ['ready', 'cancelled'],
  ready: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const PAYMENT_LABEL: Record<PaymentMethod, MessageKey> = {
  cash: 'checkout.cash',
  payme: 'checkout.payme',
  click: 'checkout.click',
};
