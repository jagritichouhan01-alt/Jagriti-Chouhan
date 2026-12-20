import type { MenuProduct } from '../types/cms';

/**
 * Ensures links rendered in <a href> cannot execute javascript: or data: URLs.
 */
export function safeHref(raw: string | undefined | null, fallback = '/'): string {
  const value = (raw ?? '').trim();
  if (!value) return fallback;
  if (value.startsWith('/') || value.startsWith('#')) {
    return value.startsWith('//') ? fallback : value;
  }
  try {
    const parsed = new URL(value);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'tel:' ||
      parsed.protocol === 'mailto:'
    ) {
      return value;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function getUnitPrice(item: MenuProduct): number | null {
  if (
    item.discountPrice !== null &&
    item.discountPrice > 0 &&
    (item.price === null || item.discountPrice < item.price)
  ) {
    return item.discountPrice;
  }
  return item.price;
}

export function formatWhatsAppNumber(raw: string): string {
  return (raw || '').replace(/\D/g, '');
}
