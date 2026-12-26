import { line } from "../../../../champion-redesign/kit";

/** An air hose along a run: ribbed rubber, its lit side on top. */
export const hose = (
  d: string,
  { base, deep, light }: Record<"base" | "deep" | "light", string>,
  ink: string,
  wide = 4.4,
) =>
  line(d, ink, wide + 3) +
  line(d, base, wide) +
  `<path d="${d}" fill="none" stroke="${deep}" stroke-width="${wide}" stroke-dasharray="1.1 2.4" opacity=".7"/>` +
  line(d, light, wide * 0.24, 0.8);
