import type { OrderStatus, ShipmentStatus } from '@zavoddan/api';
import type { BadgeColor } from '@zavoddan/ui';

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

/**
 * Buyurtma bosqichi (0–3) — jo‘natmalarning eng ortda qolganiga qarab:
 * 0 qabul qilindi · 1 zavodda tayyorlandi · 2 yo‘lda · 3 yetkazildi.
 */
export function orderStep(shipments: { status: ShipmentStatus }[]): number {
  const active = shipments.filter((s) => s.status !== 'cancelled');
  if (active.length === 0) return 0;
  const rank: Record<ShipmentStatus, number> = {
    new: 0,
    accepted: 0,
    ready: 1,
    shipped: 2,
    delivered: 3,
    cancelled: 0,
  };
  return Math.min(...active.map((s) => rank[s.status]));
}
