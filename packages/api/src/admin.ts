import type { components } from './schema';
import type { ApiClient } from './client';
import type {
  AdminBanner,
  AdminCategory,
  AdminFactory,
  AdminFactoryDetail,
  AdminFactoryPatch,
  AdminOrder,
  AdminOrderRow,
  AdminOrdersQuery,
  AdminProduct,
  AdminProductRow,
  AdminVariantPatch,
  BannerInput,
  CategoryInput,
  FactoryStatus,
  MarkupRule,
  MarkupRuleInput,
  MarkupScope,
} from './types/admin';
import type { BannerPlacement } from './types/catalog';
import type { Paginated } from './types/common';
import type { ProductStatus } from './types/factory';
import type { ShipmentStatus } from './types/orders';

// Admin paneli (7). Backend klienti 2xx bo‘lmagan javobda ApiError tashlaydi.
const data = <T>(result: { data?: unknown }): T => result.data as T;

// ---------- 7.1 Mahsulotlar ----------

export const listAdminProducts = async (
  api: ApiClient,
  query: {
    status?: ProductStatus;
    factoryId?: string;
    q?: string;
    page?: number;
    limit?: number;
  } = {},
): Promise<Paginated<AdminProductRow>> =>
  data(await api.GET('/api/v1/admin/products', { params: { query } }));

export const getAdminProduct = async (api: ApiClient, id: string): Promise<AdminProduct> =>
  data(await api.GET('/api/v1/admin/products/{id}', { params: { path: { id } } }));

export const updateAdminProduct = async (
  api: ApiClient,
  id: string,
  body: { variants?: AdminVariantPatch[]; archived?: boolean },
): Promise<void> => {
  await api.PATCH('/api/v1/admin/products/{id}', {
    params: { path: { id } },
    body: body,
  });
};

export const approveProduct = async (api: ApiClient, id: string): Promise<void> => {
  await api.POST('/api/v1/admin/products/{id}/approve', { params: { path: { id } } });
};

export const requestProductChanges = async (
  api: ApiClient,
  id: string,
  comment: string,
): Promise<void> => {
  await api.POST('/api/v1/admin/products/{id}/request-changes', {
    params: { path: { id } },
    body: { comment },
  });
};

export const rejectProduct = async (api: ApiClient, id: string, comment: string): Promise<void> => {
  await api.POST('/api/v1/admin/products/{id}/reject', {
    params: { path: { id } },
    body: { comment },
  });
};

// ---------- 7.2 Katalog ----------

export const listAdminCategories = async (api: ApiClient): Promise<AdminCategory[]> =>
  data(await api.GET('/api/v1/admin/categories'));

export const createCategory = async (api: ApiClient, body: CategoryInput): Promise<AdminCategory> =>
  data(await api.POST('/api/v1/admin/categories', { body: body }));

export const updateCategory = async (
  api: ApiClient,
  id: string,
  body: Partial<CategoryInput>,
): Promise<AdminCategory> =>
  data(
    await api.PATCH('/api/v1/admin/categories/{id}', {
      params: { path: { id } },
      body: body,
    }),
  );

export const deleteCategory = async (api: ApiClient, id: string): Promise<void> => {
  await api.DELETE('/api/v1/admin/categories/{id}', { params: { path: { id } } });
};

export const listMarkupRules = async (api: ApiClient, scope?: MarkupScope): Promise<MarkupRule[]> =>
  data(await api.GET('/api/v1/admin/markup-rules', { params: { query: { scope } } }));

export const createMarkupRule = async (
  api: ApiClient,
  body: MarkupRuleInput,
): Promise<MarkupRule> => data(await api.POST('/api/v1/admin/markup-rules', { body: body }));

export const updateMarkupRule = async (
  api: ApiClient,
  id: string,
  body: Partial<MarkupRuleInput>,
): Promise<MarkupRule> =>
  data(
    await api.PATCH('/api/v1/admin/markup-rules/{id}', {
      params: { path: { id } },
      body: body,
    }),
  );

export const deleteMarkupRule = async (api: ApiClient, id: string): Promise<void> => {
  await api.DELETE('/api/v1/admin/markup-rules/{id}', { params: { path: { id } } });
};

// ---------- 7.3 Zavodlar ----------

export const listAdminFactories = async (
  api: ApiClient,
  query: { status?: FactoryStatus; q?: string; page?: number; limit?: number } = {},
): Promise<Paginated<AdminFactory>> =>
  data(await api.GET('/api/v1/admin/factories', { params: { query } }));

export const getAdminFactory = async (api: ApiClient, id: string): Promise<AdminFactoryDetail> =>
  data(await api.GET('/api/v1/admin/factories/{id}', { params: { path: { id } } }));

export const updateAdminFactory = async (
  api: ApiClient,
  id: string,
  body: AdminFactoryPatch,
): Promise<void> => {
  await api.PATCH('/api/v1/admin/factories/{id}', { params: { path: { id } }, body });
};

// ---------- 7.4 Buyurtmalar ----------

export const listAdminOrders = async (
  api: ApiClient,
  query: AdminOrdersQuery = {},
): Promise<Paginated<AdminOrderRow>> =>
  data(await api.GET('/api/v1/admin/orders', { params: { query } }));

/** Tablar uchun sonlar — ro‘yxat bilan bir xil `q` va `factoryId` bilan so‘raladi (7.4). */
export const getAdminOrderCounts = async (
  api: ApiClient,
  query: { q?: string; factoryId?: string } = {},
): Promise<components['schemas']['AdminOrderCountsDto']> =>
  data(await api.GET('/api/v1/admin/orders/counts', { params: { query } }));

export const getAdminOrder = async (api: ApiClient, id: string): Promise<AdminOrder> =>
  data(await api.GET('/api/v1/admin/orders/{id}', { params: { path: { id } } }));

/** Bekor qilishda `note` majburiy. */
export const updateAdminShipment = async (
  api: ApiClient,
  id: string,
  body: { status: ShipmentStatus; note?: string },
): Promise<void> => {
  await api.PATCH('/api/v1/admin/shipments/{id}', { params: { path: { id } }, body });
};

export const cancelAdminOrder = async (
  api: ApiClient,
  id: string,
  reason: string,
): Promise<void> => {
  await api.POST('/api/v1/admin/orders/{id}/cancel', {
    params: { path: { id } },
    body: { reason },
  });
};

// ---------- 7.4.1 Narx sozlamalari ----------

export type PricingSettings = components['schemas']['PricingSettingsDto'];

export const getPricingSettings = async (api: ApiClient): Promise<PricingSettings> =>
  data(await api.GET('/api/v1/admin/settings/pricing'));

/** Faqat super_admin (403 PERMISSION_DENIED). `priceRounding` — tiyin. */
export const updatePricingSettings = async (
  api: ApiClient,
  body: components['schemas']['UpdatePricingSettingsDto'],
): Promise<PricingSettings> => data(await api.PATCH('/api/v1/admin/settings/pricing', { body }));

// ---------- 7.5 Bannerlar ----------

export const listAdminBanners = async (
  api: ApiClient,
  placement?: BannerPlacement,
): Promise<AdminBanner[]> =>
  data(await api.GET('/api/v1/admin/banners', { params: { query: { placement } } }));

export const createBanner = async (api: ApiClient, body: BannerInput): Promise<void> => {
  await api.POST('/api/v1/admin/banners', { body: body });
};

export const updateBanner = async (
  api: ApiClient,
  id: string,
  body: Partial<BannerInput>,
): Promise<void> => {
  await api.PATCH('/api/v1/admin/banners/{id}', {
    params: { path: { id } },
    body: body,
  });
};

export const deleteBanner = async (api: ApiClient, id: string): Promise<void> => {
  await api.DELETE('/api/v1/admin/banners/{id}', { params: { path: { id } } });
};

/** Bir joylashuvdagi slaydlar tartibi: ids[0] — birinchi. */
export const reorderBanners = async (
  api: ApiClient,
  placement: BannerPlacement,
  ids: string[],
): Promise<void> => {
  await api.PUT('/api/v1/admin/banners/reorder', { body: { placement, ids } });
};
