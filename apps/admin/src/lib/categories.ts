import type { AdminCategory } from '@zavoddan/api';

export interface CategoryRow extends AdminCategory {
  depth: number;
  hasChildren: boolean;
}

/** Tekis ro‘yxat → daraxt tartibidagi qatorlar (ota, keyin bolalari; sort, keyin nom bo‘yicha). */
export function flattenCategories(all: AdminCategory[]): CategoryRow[] {
  const byParent = new Map<string | null, AdminCategory[]>();
  const ids = new Set(all.map((c) => c.id));
  for (const c of all) {
    const key = c.parentId && ids.has(c.parentId) ? c.parentId : null;
    byParent.set(key, [...(byParent.get(key) ?? []), c]);
  }
  const out: CategoryRow[] = [];
  const walk = (parent: string | null, depth: number) => {
    const kids = [...(byParent.get(parent) ?? [])].sort(
      (a, b) => a.sort - b.sort || a.nameUz.localeCompare(b.nameUz),
    );
    for (const c of kids) {
      out.push({ ...c, depth, hasChildren: byParent.has(c.id) });
      walk(c.id, depth + 1);
    }
  };
  walk(null, 0);
  return out;
}

/** Kategoriya va uning barcha avlodlari (ota sifatida tanlab bo‘lmaydi — CATEGORY_CYCLE). */
export function subtree(all: AdminCategory[], id: string): Set<string> {
  const out = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of all) {
      if (c.parentId && out.has(c.parentId) && !out.has(c.id)) {
        out.add(c.id);
        grew = true;
      }
    }
  }
  return out;
}
