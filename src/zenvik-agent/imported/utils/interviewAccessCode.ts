/** Uniform six-digit PIN from browser cryptographic entropy; never Math.random. */
export function generateInterviewAccessCode(): string {
  const range = 900000;
  const bound = Math.floor(0x100000000 / range) * range;
  const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0]! >= bound);
  return String(100000 + value[0]! % range);
}
