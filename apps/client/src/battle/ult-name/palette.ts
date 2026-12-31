import type { Tone } from "./touches";

/** The three tones a name is drawn in besides cream and ink. */
export type NamePalette = Record<Tone, string>;

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function toHsl(color: number): Hsl {
  const [r, g, b] = [16, 8, 0].map((at) => ((color >> at) & 255) / 255);
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min,
    l = (max + min) / 2;
  if (!d) return { h: 0, s: 0, l };
  const h =
    max === r
      ? ((g - b) / d + 6) % 6
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return { h: h * 60, s: d / (1 - Math.abs(2 * l - 1)), l };
}

const css = ({ h, s, l }: Hsl) =>
  `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;

/**
 * A move's colour (the champion's own, or its skin's) as light, foot and
 * shaded side. Dull and dark colours are lifted, so an earth name stands
 * off dark stone; very pale ones are held down, so the foot still shows
 * under the cream. A grey stays grey: its saturation is multiplied, never
 * set.
 */
export function namePalette(color: number): NamePalette {
  const own = toHsl(color);
  const s = own.s < 0.5 ? Math.min(0.55, own.s * 1.6) : own.s,
    l = Math.min(0.78, Math.max(0.65, own.l));
  // Warm light leans to yellow, as a flame's heart and sunlit rock do.
  const lit = own.h < 45 ? Math.min(46, own.h + 26) : own.h;
  return {
    foot: css({ h: own.h, s, l }),
    side: css({ h: own.h, s: Math.min(s, 0.72), l: l * 0.57 }),
    light: css({ h: lit, s, l: Math.min(0.9, l + 0.18) }),
  };
}
