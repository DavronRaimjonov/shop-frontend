import type { Lang } from './common';

export type StaffPermission =
  | 'dashboard'
  | 'orders'
  | 'returns'
  | 'refunds'
  | 'factories'
  | 'products'
  | 'payouts'
  | 'buyers'
  | 'catalog'
  | 'content'
  | 'support';

export interface MeFactory {
  id: string;
  name: string;
  slug: string;
  status: string;
  /** Zavod mahsulot kirita oladimi (3.6). */
  canSubmitProducts: boolean;
  /** Ruxsat so‘rovi yuborilgan vaqt; admin javob bergach yana null. */
  permissionRequestedAt: string | null;
}

export interface MeStaff {
  role: 'admin' | 'super_admin';
  permissions: StaffPermission[];
}

/** GET /me (3.7). */
export interface Me {
  id: string;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  lang: Lang;
  telegram: { username: string | null; photoUrl: string | null } | null;
  roles: {
    buyer: boolean;
    factory: MeFactory | null;
    staff: MeStaff | null;
  };
}
