import { CartDTO, CartItemDTO } from '@/types/cart';
import { ProductDTO } from './productService';

const GUEST_CART_STORAGE_KEY = 'siya_vastra_guest_bag_v1';

export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 250;

export interface GuestCartProductSnapshot {
  name?: string;
  firstImageUrl?: string;
  unitPrice?: number;
  stock?: number;
}

export interface GuestCartItem {
  productId: number;
  name: string;
  firstImageUrl: string;
  unitPrice: number;
  quantity: number;
  stock: number;
  customizationNote?: string;
}

const canUseStorage = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export const buildSnapshotFromProduct = (product: ProductDTO): GuestCartProductSnapshot => ({
  name: product.name,
  firstImageUrl: product.imageUrls?.[0] || '',
  unitPrice: Number(product.price) || 0,
  stock: typeof product.stock === 'number' ? product.stock : 99,
});

export const getGuestItems = (): GuestCartItem[] => {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is GuestCartItem =>
          Boolean(item) &&
          typeof item.productId === 'number' &&
          Number.isFinite(item.productId) &&
          typeof item.quantity === 'number' &&
          item.quantity > 0
      )
      .map((item) => ({
        productId: item.productId,
        name: typeof item.name === 'string' && item.name.trim() ? item.name : `Saree #${item.productId}`,
        firstImageUrl: typeof item.firstImageUrl === 'string' ? item.firstImageUrl : '',
        unitPrice: Number(item.unitPrice) || 0,
        quantity: Math.max(1, Math.floor(item.quantity)),
        stock: typeof item.stock === 'number' && item.stock >= 0 ? item.stock : 99,
        customizationNote:
          typeof item.customizationNote === 'string' && item.customizationNote.trim()
            ? item.customizationNote.trim()
            : undefined,
      }));
  } catch {
    return [];
  }
};

export const saveGuestItems = (items: GuestCartItem[]): void => {
  if (!canUseStorage()) return;
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
    } else {
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
};

export const clearGuestCart = (): void => {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch {
    // Ignore storage restriction errors
  }
};

export const getGuestBagState = (): {
  count: number;
  quantities: Record<number, number>;
} => {
  const items = getGuestItems();
  const quantities: Record<number, number> = {};
  let count = 0;
  for (const item of items) {
    quantities[item.productId] = item.quantity;
    count += item.quantity;
  }
  return { count, quantities };
};

export const addGuestItem = (
  productId: number,
  quantity = 1,
  customizationNote?: string,
  snapshot?: GuestCartProductSnapshot
): GuestCartItem[] => {
  const safeQty = Math.max(1, Math.floor(quantity || 1));
  const items = getGuestItems();
  const existingIndex = items.findIndex((i) => i.productId === productId);
  const trimmedNote = customizationNote?.trim() || undefined;

  if (existingIndex >= 0) {
    const existing = items[existingIndex];
    const effectiveStock =
      typeof snapshot?.stock === 'number' && snapshot.stock > 0
        ? snapshot.stock
        : existing.stock > 0
          ? existing.stock
          : 99;
    const nextQty = Math.min(effectiveStock, existing.quantity + safeQty);

    items[existingIndex] = {
      ...existing,
      name: snapshot?.name || existing.name,
      firstImageUrl: snapshot?.firstImageUrl || existing.firstImageUrl,
      unitPrice:
        typeof snapshot?.unitPrice === 'number' ? snapshot.unitPrice : existing.unitPrice,
      stock: effectiveStock,
      quantity: nextQty,
      customizationNote: trimmedNote || existing.customizationNote,
    };
  } else {
    const effectiveStock =
      typeof snapshot?.stock === 'number' && snapshot.stock > 0 ? snapshot.stock : 99;
    items.push({
      productId,
      name: snapshot?.name || `Saree #${productId}`,
      firstImageUrl: snapshot?.firstImageUrl || '',
      unitPrice: typeof snapshot?.unitPrice === 'number' ? snapshot.unitPrice : 0,
      stock: effectiveStock,
      quantity: Math.min(effectiveStock, safeQty),
      customizationNote: trimmedNote,
    });
  }

  saveGuestItems(items);
  return items;
};

export const updateGuestItemQuantity = (
  productId: number,
  quantity: number
): GuestCartItem[] => {
  const items = getGuestItems();
  const index = items.findIndex((i) => i.productId === productId);
  if (index < 0) return items;

  if (quantity <= 0) {
    const filtered = items.filter((i) => i.productId !== productId);
    saveGuestItems(filtered);
    return filtered;
  }

  const target = items[index];
  const maxStock = target.stock > 0 ? target.stock : 99;
  items[index] = {
    ...target,
    quantity: Math.min(maxStock, Math.floor(quantity)),
  };
  saveGuestItems(items);
  return items;
};

export const removeGuestItem = (productId: number): GuestCartItem[] => {
  const filtered = getGuestItems().filter((i) => i.productId !== productId);
  saveGuestItems(filtered);
  return filtered;
};

export const buildGuestCartDTO = (liveCatalog?: ProductDTO[]): CartDTO => {
  const items = getGuestItems();
  const catalogById = new Map<number, ProductDTO>();
  if (liveCatalog) {
    for (const p of liveCatalog) {
      catalogById.set(p.id, p);
    }
  }

  let catalogEnriched = false;
  const enrichedGuestItems: GuestCartItem[] = items.map((item) => {
    const liveProduct = catalogById.get(item.productId);
    if (!liveProduct) return item;
    catalogEnriched = true;
    const stock = typeof liveProduct.stock === 'number' ? liveProduct.stock : item.stock;
    return {
      ...item,
      name: liveProduct.name,
      firstImageUrl: liveProduct.imageUrls?.[0] || item.firstImageUrl,
      unitPrice: Number(liveProduct.price) || item.unitPrice,
      stock,
      quantity: stock > 0 ? Math.min(item.quantity, stock) : item.quantity,
    };
  });

  if (catalogEnriched) {
    saveGuestItems(enrichedGuestItems);
  }

  const cartItems: CartItemDTO[] = enrichedGuestItems.map((item) => ({
    productId: item.productId,
    name: item.name,
    firstImageUrl: item.firstImageUrl,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    itemTotal: item.unitPrice * item.quantity,
    stock: item.stock,
    customizationNote: item.customizationNote,
  }));

  const subtotal = cartItems.reduce((sum, i) => sum + i.itemTotal, 0);
  const totalProducts = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const shipping =
    cartItems.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  return {
    items: cartItems,
    summary: {
      subtotal,
      shipping,
      totalProducts,
      total: subtotal + shipping,
    },
  };
};

export const mergeGuestCartIntoServer = async (
  addToServerCart: (
    productId: number,
    quantity: number,
    customizationNote?: string
  ) => Promise<unknown>
): Promise<number> => {
  const items = getGuestItems();
  if (items.length === 0) return 0;

  let mergedCount = 0;
  for (const item of items) {
    await addToServerCart(item.productId, item.quantity, item.customizationNote);
    removeGuestItem(item.productId);
    mergedCount += 1;
  }
  return mergedCount;
};
