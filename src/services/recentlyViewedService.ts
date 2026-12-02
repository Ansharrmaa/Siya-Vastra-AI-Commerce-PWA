import { ProductDTO } from './productService';

const RECENTLY_VIEWED_STORAGE_KEY = 'siya_vastra_recently_viewed_v1';
const MAX_RECENTLY_VIEWED = 10;

export interface RecentlyViewedItem {
  id: number;
  name: string;
  price: number;
  stock: number;
  categoryName: string;
  imageUrls: string[];
  viewedAt: number;
}

const canUseStorage = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export const getRecentlyViewed = (excludeProductId?: number): RecentlyViewedItem[] => {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentlyViewedItem =>
          Boolean(item) &&
          typeof item.id === 'number' &&
          typeof item.name === 'string' &&
          item.id !== excludeProductId
      )
      .slice(0, MAX_RECENTLY_VIEWED);
  } catch {
    return [];
  }
};

export const recordRecentlyViewed = (product: ProductDTO): RecentlyViewedItem[] => {
  if (!canUseStorage() || !product || !product.id) return [];
  const existing = getRecentlyViewed().filter((item) => item.id !== product.id);
  const entry: RecentlyViewedItem = {
    id: product.id,
    name: product.name,
    price: Number(product.price) || 0,
    stock: typeof product.stock === 'number' ? product.stock : 0,
    categoryName: product.categoryName || 'Couture',
    imageUrls: Array.isArray(product.imageUrls) ? product.imageUrls.slice(0, 2) : [],
    viewedAt: Date.now(),
  };
  const updated = [entry, ...existing].slice(0, MAX_RECENTLY_VIEWED);
  try {
    window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
};

export const syncRecentlyViewedCatalog = (liveCatalog: ProductDTO[]): RecentlyViewedItem[] => {
  const current = getRecentlyViewed();
  if (current.length === 0 || liveCatalog.length === 0) return current;
  const byId = new Map(liveCatalog.map((p) => [p.id, p]));
  const updated = current.map((item) => {
    const live = byId.get(item.id);
    if (!live) return item;
    return {
      ...item,
      name: live.name,
      price: Number(live.price) || item.price,
      stock: typeof live.stock === 'number' ? live.stock : item.stock,
      categoryName: live.categoryName || item.categoryName,
      imageUrls: live.imageUrls?.length ? live.imageUrls.slice(0, 2) : item.imageUrls,
    };
  });
  try {
    window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
};

export const clearRecentlyViewed = (): void => {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};
