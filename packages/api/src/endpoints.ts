import type { components } from './schema';
import type { ApiClient } from './client';
import { cartToken } from './cart-token';
import { networkError, toApiError } from './errors';
import type { Cart, FavoriteItem } from './types/cart';
import type { Paginated } from './types/common';
import type { ProductCard, ProductQuery } from './types/catalog';
import type {
  FactoryProduct,
  FactoryProductRow,
  FactoryShipment,
  FilePurpose,
  ProductInput,
  ProductStatus,
  ShipmentAction,
  StockMovement,
  StockResult,
  UploadedFile,
} from './types/factory';
import type { Me } from './types/me';
import type {
  Address,
  AddressInput,
  CheckoutPreview,
  OrderDetail,
  OrderStatus,
  OrderSummary,
  PaymentMethod,
} from './types/orders';

/**
 * Swagger'da javob tiplari yo‘q endpointlar uchun yupqa qobiq: so‘rov qismi generatsiya qilingan
 * tiplar bilan tekshiriladi, javob — qo‘lda yozilgan tip (src/types).
 */
const data = <T>(result: { data?: unknown }): T => result.data as T;

export const getMe = async (api: ApiClient): Promise<Me> => data<Me>(await api.GET('/api/v1/me'));

/** Mehmon savatini kirgan foydalanuvchi savatiga qo‘shish (5.4). */
export const mergeCart = async (api: ApiClient, cartToken: string): Promise<void> => {
  await api.POST('/api/v1/cart/merge', { body: { cartToken } });
};

/** X-Cart-Token sarlavhasini klient o‘zi qo‘shadi (faqat token bo‘lsa). */
export const getCart = async (api: ApiClient): Promise<Cart> =>
  data<Cart>(await api.GET('/api/v1/cart'));

/**
 * Savatga variant qo‘shish (bor bo‘lsa miqdor qo‘shiladi). Mehmon uchun javobdagi `cartToken`
 * localStorage'ga saqlanadi — keyingi /cart so‘rovlari X-Cart-Token bilan ketadi (5.4).
 */
export const addToCart = async (api: ApiClient, variantId: string, qty = 1): Promise<Cart> => {
  const cart = data<Cart>(await api.POST('/api/v1/cart/items', { body: { variantId, qty } }));
  if (cart.cartToken) cartToken.set(cart.cartToken);
  return cart;
};

export const getFavorites = async (api: ApiClient): Promise<FavoriteItem[]> =>
  data<FavoriteItem[]>(await api.GET('/api/v1/me/favorites'));

export const addFavorite = async (api: ApiClient, variantId: string): Promise<void> => {
  await api.POST('/api/v1/me/favorites', { body: { variantId } });
};

export const removeFavorite = async (api: ApiClient, variantId: string): Promise<void> => {
  await api.DELETE('/api/v1/me/favorites/{variantId}', { params: { path: { variantId } } });
};

/** Banner bosilganini qayd qilish (statistika). Xato bo‘lsa ham foydalanuvchiga ta'sir qilmaydi. */
export const trackBannerClick = async (api: ApiClient, id: string): Promise<void> => {
  try {
    await api.POST('/api/v1/banners/{id}/click', { params: { path: { id } } });
  } catch {
    // statistika — e'tiborsiz
  }
};

/** GET /products (brauzerdan; server sahifalari o‘z keshlangan funksiyasidan foydalanadi). */
export const listProducts = async (
  api: ApiClient,
  query: ProductQuery = {},
): Promise<Paginated<ProductCard>> =>
  data<Paginated<ProductCard>>(await api.GET('/api/v1/products', { params: { query } }));

/** «Shu mahsulot kerak» (5.7). Mehmon uchun telefon majburiy. */
export const createProductRequest = async (
  api: ApiClient,
  body: { query: string; comment?: string; phone?: string },
): Promise<void> => {
  await api.POST('/api/v1/product-requests', { body });
};

/** «Kelganda xabar ber» (5.7) — login talab qiladi. */
export const subscribeStock = async (
  api: ApiClient,
  productId: string,
  variantId: string,
): Promise<void> => {
  await api.POST('/api/v1/products/{id}/subscribe-stock', {
    params: { path: { id: productId } },
    body: { variantId },
  });
};

/** Savat qatorini o‘zgartirish: miqdor va/yoki tanlov (5.4). Javob — yangilangan savat. */
export const updateCartItem = async (
  api: ApiClient,
  variantId: string,
  patch: { qty?: number; isSelected?: boolean },
): Promise<Cart> =>
  data<Cart>(
    await api.PATCH('/api/v1/cart/items/{variantId}', {
      params: { path: { variantId } },
      body: patch,
    }),
  );

export const removeCartItem = async (api: ApiClient, variantId: string): Promise<Cart> =>
  data<Cart>(
    await api.DELETE('/api/v1/cart/items/{variantId}', { params: { path: { variantId } } }),
  );

// ---------- Manzillar, rasmiylashtirish, buyurtmalar (5.5–5.6) ----------

export const getAddresses = async (api: ApiClient): Promise<Address[]> =>
  data<Address[]>(await api.GET('/api/v1/me/addresses'));

export const createAddress = async (api: ApiClient, body: AddressInput): Promise<Address> =>
  data<Address>(await api.POST('/api/v1/me/addresses', { body }));

export const updateAddress = async (
  api: ApiClient,
  id: string,
  body: Partial<AddressInput>,
): Promise<Address> =>
  data<Address>(await api.PATCH('/api/v1/me/addresses/{id}', { params: { path: { id } }, body }));

export const deleteAddress = async (api: ApiClient, id: string): Promise<void> => {
  await api.DELETE('/api/v1/me/addresses/{id}', { params: { path: { id } } });
};

export const checkoutPreview = async (api: ApiClient): Promise<CheckoutPreview> =>
  data<CheckoutPreview>(await api.POST('/api/v1/checkout/preview'));

/**
 * Buyurtma yaratish. `idempotencyKey` — «Buyurtma berish» bosilganda BIR MARTA yaratiladi va
 * qayta urinishlarda o‘sha yuboriladi: backend o‘sha buyurtmani qaytaradi, ikkinchisini yaratmaydi.
 */
export const createOrder = async (
  api: ApiClient,
  body: {
    addressId: string;
    paymentMethod: PaymentMethod;
    source?: 'web' | 'tma';
    comment?: string;
  },
  idempotencyKey: string,
): Promise<OrderDetail> =>
  data<OrderDetail>(
    await api.POST('/api/v1/orders', {
      // Swagger'da `source` majburiy (hujjatda ixtiyoriy) — standart: web.
      body: { ...body, source: body.source ?? 'web' },
      params: { header: { 'Idempotency-Key': idempotencyKey } },
    }),
  );

export const listOrders = async (
  api: ApiClient,
  query: { status?: OrderStatus; page?: number; limit?: number } = {},
): Promise<Paginated<OrderSummary>> =>
  data<Paginated<OrderSummary>>(await api.GET('/api/v1/orders', { params: { query } }));

export const getOrder = async (api: ApiClient, id: string): Promise<OrderDetail> =>
  data<OrderDetail>(await api.GET('/api/v1/orders/{id}', { params: { path: { id } } }));

/** To‘lov havolasini qayta olish (5.6.1). 409 ORDER_NOT_PAYABLE — to‘langan/bekor/muddati o‘tgan. */
export const payOrder = async (
  api: ApiClient,
  id: string,
): Promise<components['schemas']['PayLinkDto']> =>
  data(await api.POST('/api/v1/orders/{id}/pay', { params: { path: { id } } }));

export const cancelOrder = async (
  api: ApiClient,
  id: string,
  reason?: string,
): Promise<OrderDetail> =>
  data<OrderDetail>(
    await api.POST('/api/v1/orders/{id}/cancel', { params: { path: { id } }, body: { reason } }),
  );

export const updateMe = async (
  api: ApiClient,
  body: { firstName?: string; lastName?: string; lang?: 'uz' | 'ru' },
): Promise<Me> => data<Me>(await api.PATCH('/api/v1/me', { body }));

// ---------- Zavod paneli (6) ----------

export const listFactoryProducts = async (
  api: ApiClient,
  query: { status?: ProductStatus; page?: number; limit?: number } = {},
): Promise<Paginated<FactoryProductRow>> =>
  data<Paginated<FactoryProductRow>>(
    await api.GET('/api/v1/factory/products', { params: { query } }),
  );

export const getFactoryProduct = async (api: ApiClient, id: string): Promise<FactoryProduct> =>
  data<FactoryProduct>(
    await api.GET('/api/v1/factory/products/{id}', { params: { path: { id } } }),
  );

export const createFactoryProduct = async (
  api: ApiClient,
  body: ProductInput,
): Promise<{ id: string }> =>
  data<{ id: string }>(await api.POST('/api/v1/factory/products', { body }));

export const updateFactoryProduct = async (
  api: ApiClient,
  id: string,
  body: Partial<ProductInput>,
): Promise<{ id: string }> =>
  data<{ id: string }>(
    await api.PATCH('/api/v1/factory/products/{id}', {
      params: { path: { id } },
      body,
    }),
  );

export const submitFactoryProduct = async (api: ApiClient, id: string): Promise<void> => {
  await api.POST('/api/v1/factory/products/{id}/submit', { params: { path: { id } } });
};

export const withdrawFactoryProduct = async (api: ApiClient, id: string): Promise<void> => {
  await api.POST('/api/v1/factory/products/{id}/withdraw', { params: { path: { id } } });
};

/** «Ruxsat so‘rash» — mahsulot kiritish huquqi (PRODUCT_SUBMIT_DISABLED bo‘lsa). */
export const requestProductPermission = async (api: ApiClient): Promise<void> => {
  await api.POST('/api/v1/factory/permission-request');
};

export const moveStock = async (
  api: ApiClient,
  body: { variantId: string; delta: number; note?: string },
): Promise<StockResult> =>
  data<StockResult>(await api.POST('/api/v1/factory/stock-movements', { body }));

export const listStockMovements = async (
  api: ApiClient,
  query: { variantId?: string; page?: number; limit?: number } = {},
): Promise<Paginated<StockMovement>> =>
  data<Paginated<StockMovement>>(
    await api.GET('/api/v1/factory/stock-movements', { params: { query } }),
  );

export const listFactoryShipments = async (
  api: ApiClient,
  query: { status?: FactoryShipment['status']; page?: number; limit?: number } = {},
): Promise<Paginated<FactoryShipment>> =>
  data<Paginated<FactoryShipment>>(
    await api.GET('/api/v1/factory/shipments', { params: { query } }),
  );

export const getFactoryShipment = async (api: ApiClient, id: string): Promise<FactoryShipment> =>
  data<FactoryShipment>(
    await api.GET('/api/v1/factory/shipments/{id}', { params: { path: { id } } }),
  );

/** new → accepted (confirm) → ready (pack) → shipped (ship) → delivered (deliver). */
export const factoryShipmentAction = async (
  api: ApiClient,
  id: string,
  action: ShipmentAction,
): Promise<FactoryShipment> => {
  const opts = { params: { path: { id } } };
  const r =
    action === 'confirm'
      ? await api.POST('/api/v1/factory/shipments/{id}/confirm', opts)
      : action === 'pack'
        ? await api.POST('/api/v1/factory/shipments/{id}/pack', opts)
        : action === 'ship'
          ? await api.POST('/api/v1/factory/shipments/{id}/ship', opts)
          : await api.POST('/api/v1/factory/shipments/{id}/deliver', opts);
  return data<FactoryShipment>(r);
};

export const cancelFactoryShipment = async (
  api: ApiClient,
  id: string,
  reason: string,
): Promise<FactoryShipment> =>
  data<FactoryShipment>(
    await api.POST('/api/v1/factory/shipments/{id}/cancel', {
      params: { path: { id } },
      body: { reason },
    }),
  );

/**
 * Faylni S3'ga yuklash (4-bo‘lim): presign → PUT (aynan presign sarlavhalari bilan) → complete.
 * Fayl backend orqali o‘tmaydi.
 */
export async function uploadFile(
  api: ApiClient,
  file: File,
  purpose: FilePurpose,
): Promise<UploadedFile> {
  const presign = data<{
    fileId: string;
    uploadUrl: string;
    method: string;
    headers: Record<string, string>;
  }>(
    await api.POST('/api/v1/files/presign', {
      body: { purpose, mime: file.type, size: file.size },
    }),
  );
  let put: Response;
  try {
    put = await fetch(presign.uploadUrl, {
      method: presign.method || 'PUT',
      headers: presign.headers,
      body: file,
    });
  } catch (e) {
    throw networkError(e);
  }
  if (!put.ok) throw await toApiError(put);
  return data<UploadedFile>(
    await api.POST('/api/v1/files/{id}/complete', { params: { path: { id: presign.fileId } } }),
  );
}
