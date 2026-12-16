import type { ShipmentAction, ShipmentStatus } from '@zavoddan/api';
import type { MessageKey } from '@zavoddan/i18n';
import type { BadgeColor } from '@zavoddan/ui';

export const TABS: { status: ShipmentStatus; label: MessageKey }[] = [
  { status: 'new', label: 'fp.tabNew' },
  { status: 'accepted', label: 'fp.tabAccepted' },
  { status: 'ready', label: 'fp.tabReady' },
  { status: 'shipped', label: 'fp.tabShipped' },
  { status: 'delivered', label: 'fp.tabDelivered' },
  { status: 'cancelled', label: 'fp.tabCancelled' },
];

export const BADGE: Record<ShipmentStatus, BadgeColor> = {
  new: 'yellow',
  accepted: 'blue',
  ready: 'blue',
  shipped: 'blue',
  delivered: 'green',
  cancelled: 'red',
};

/** Holatdan keyingi amal (6.3). */
export const NEXT: Partial<Record<ShipmentStatus, { action: ShipmentAction; label: MessageKey }>> =
  {
    new: { action: 'confirm', label: 'fp.actConfirm' },
    accepted: { action: 'pack', label: 'fp.actPack' },
    ready: { action: 'ship', label: 'fp.actShip' },
    shipped: { action: 'deliver', label: 'fp.actDeliver' },
  };

/** Bekor qilish faqat new / accepted holatida. */
export const CANCELLABLE: ShipmentStatus[] = ['new', 'accepted'];

export const isOverdue = (deadline: string | null, status: ShipmentStatus) =>
  deadline !== null &&
  (status === 'new' || status === 'accepted') &&
  new Date(deadline).getTime() < Date.now();
