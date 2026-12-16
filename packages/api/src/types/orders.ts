import type { CartItem, Cart } from './cart';

/** Manzil (5.5). */
export interface Address {
  id: string;
  label: string | null;
  region: string;
  district: string;
  street: string;
  house: string | null;
  apartment: string | null;
  landmark: string | null;
  lat: number | null;
  lng: number | null;
  recipientName: string;
  recipientPhone: string;
  isDefault: boolean;
}

export type AddressInput = Omit<
  Address,
  'id' | 'isDefault' | 'lat' | 'lng' | 'label' | 'house' | 'apartment' | 'landmark'
> & {
  label?: string;
  house?: string;
  apartment?: string;
  landmark?: string;
  isDefault?: boolean;
};

/** POST /checkout/preview: tanlangan qatorlar zavodlar bo‘yicha jo‘natmalarga bo‘lingan. */
export interface CheckoutPreview {
  shipments: { factory: { id: string; name: string }; items: CartItem[]; itemsTotal: number }[];
  problems: { variantId: string; problem: CartItem['problem'] }[];
  canOrder: boolean;
  summary: Cart['summary'];
}

export type PaymentMethod = 'cash' | 'payme' | 'click';
/** `payment.status` (5.6.1). */
export type PaymentStatus = 'created' | 'pending' | 'paid' | 'cancelled' | 'refunded';
export type OrderStatus =
  'created' | 'confirmed' | 'paid' | 'in_progress' | 'completed' | 'cancelled';
export type ShipmentStatus = 'new' | 'accepted' | 'ready' | 'shipped' | 'delivered' | 'cancelled';

/** GET /orders ro‘yxatidagi buyurtma (5.6). */
export interface OrderSummary {
  id: string;
  number: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  grandTotal: number;
  savingsTotal: number;
  createdAt: string;
  shipments: { id: string; number: string; status: ShipmentStatus; factory: string }[];
}

export interface OrderItemView {
  id: string;
  variantId: string;
  name: string;
  qty: number;
  salePrice: number;
  marketPrice: number | null;
  lineTotal: number;
  returnedQty: number;
}

/** GET /orders/{id} (5.6). Manzil — buyurtma paytidagi nusxa. */
export interface OrderDetail {
  id: string;
  number: number;
  status: OrderStatus;
  source: string;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  payment: {
    id: string;
    provider: string;
    status: PaymentStatus;
    amount: number;
    expiresAt: string | null;
    paidAt: string | null;
    /** Faqat to‘lash mumkin bo‘lganda (5.6.1). */
    redirectUrl: string | null;
  } | null;
  totals: {
    itemsTotal: number;
    marketTotal: number;
    savingsTotal: number;
    deliveryTotal: number;
    grandTotal: number;
  };
  address: Partial<Address> | null;
  comment: string | null;
  cancelReason: string | null;
  createdAt: string;
  canCancel: boolean;
  shipments: {
    id: string;
    number: string;
    status: ShipmentStatus;
    factory: { id: string; name: string; slug: string };
    itemsTotal: number;
    deliveredAt: string | null;
    cancelReason: string | null;
    items: OrderItemView[];
  }[];
  history: {
    entity: string;
    from: string | null;
    to: string;
    by: string;
    note: string | null;
    at: string;
  }[];
}
