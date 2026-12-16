import type { Me, StaffPermission } from '@zavoddan/api';

/** Super admin — hamma bo‘lim; admin — faqat berilgan ruxsatlar (7). */
export const can = (me: Me | null | undefined, perm: StaffPermission): boolean => {
  const staff = me?.roles.staff;
  if (!staff) return false;
  return staff.role === 'super_admin' || staff.permissions.includes(perm);
};
