const MAX_TILT_DEG = 1.5;

/**
 * Post-it'in hafif eğimi: görev id'sinden türetilir, böylece her açılışta
 * aynı kalır. Sonuç [-1.5, +1.5] derece aralığındadır.
 */
export function tiltFromId(id: string): number {
  // FNV-1a
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const unit = (hash >>> 0) / 0xffffffff;
  return Math.round((unit * 2 - 1) * MAX_TILT_DEG * 10) / 10;
}
