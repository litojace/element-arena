/** The same picture `k` times as large about its own middle. */
export const scaled = <P extends Record<"x" | "y" | "w" | "h", number>>(
  art: P,
  k: number,
): P => ({ ...art, x: art.x * k, y: art.y * k, w: art.w * k, h: art.h * k });
