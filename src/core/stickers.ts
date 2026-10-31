/** Göreve iliştirilebilen çizimlerin anahtarları (tasks.sticker sütununda saklanır). */
export const STICKER_KEYS = [
  'book',
  'bag',
  'coffee',
  'sneaker',
  'basket',
  'cat',
  'star',
  'heart',
] as const;

export type StickerKey = (typeof STICKER_KEYS)[number];

export function isStickerKey(value: unknown): value is StickerKey {
  return typeof value === 'string' && (STICKER_KEYS as readonly string[]).includes(value);
}
