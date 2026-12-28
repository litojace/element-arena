/** The film cut into stretches of frames, for pages to film side by side. */
import { FPS } from "./engine/scene";

/** As many frames as no page finds long. */
const STRETCH = 120;

/** The frames `first` to `end` in stretches, each inside one of `parts`. */
export function stretchesOf(
  parts: readonly { start: number; end: number }[],
  first: number,
  end: number,
) {
  return parts.flatMap((part) => {
    const from = Math.max(first, Math.round(part.start * FPS)),
      to = Math.min(end, Math.round(part.end * FPS)),
      n = Math.max(0, Math.ceil((to - from) / STRETCH));
    return Array.from({ length: n }, (_, i) => ({
      from: from + i * STRETCH,
      to: Math.min(to, from + (i + 1) * STRETCH),
    }));
  });
}
