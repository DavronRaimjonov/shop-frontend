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
