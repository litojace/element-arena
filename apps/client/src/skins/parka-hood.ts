import type { CharacterId } from "@arena/shared";
import { fullHeadwear } from "./full-headwear";
import type { Kit } from "./modern-designs";

export interface Parka {
  cloth: string;
  seam: string;
  fur: string;
  /** The dark tips of the fur. */
  tip: string;
  beads: readonly string[];
}

const TUFTS = 15;
const BEADS = 7;

/**
 * A parka's hood on a redesigned head, in profile and from behind: cloth over
 * the whole skull down to the nape, and in profile its fur ruff round the
 * face with dark-tipped tufts and a band of beads inside it. Null from the
 * front, where only the ruff shows, and on today's bodies: the costume draws
 * its own there.
 */
export function parkaHood(k: Kit, parka: Parka) {
  const on =
    k.side || k.back ? fullHeadwear(k, { open: 4, nape: 0.9, thick: 4 }) : null;
  if (!on) return null;
  if (k.back) {
    const [top, hem] = [on.at(0, 0.97), on.at(0, 0.04)];
    return on.wrap(
      k.path(on.outline, parka.cloth, k.ink, 1.1) +
        k.line(`M${top.join(" ")}L${hem.join(" ")}`, parka.seam, 1.2) +
        k.line(on.round(0.02, -0.97, 0.97), parka.fur, 3.4),
    );
  }
  const across = (n: number, from: number, to: number) =>
    Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));
  const tufts = across(TUFTS, -0.97, 0.97)
    .map((u) => {
      const [x, y] = on.at(u, 0);
      // They point off the cloth: down at the brow, toward the face behind it.
      const lean = k.side * (u < 0.1 ? 3.4 : 0.6);
      return (
        k.circle(x + lean * 0.6, y + 2, 3.2, parka.fur, "none", 0) +
        k.line(`M${x + lean * 0.6} ${y + 2}l${lean} 3.6`, parka.tip, 1.1)
      );
    })
    .join("");
  const beads = across(BEADS, 0.1, 0.86)
    .map((u, i) => {
      const [x, y] = on.at(u, 0.24);
      return k.circle(
        x,
        y,
        1.6,
        parka.beads[i % parka.beads.length],
        k.ink,
        0.4,
      );
    })
    .join("");
  return on.wrap(
    k.path(on.outline, parka.cloth, k.ink, 1.1) +
      k.line(on.round(0.55, -0.86, 0.5), parka.seam, 1.2) +
      k.line(on.round(0, -0.98, 0.98), parka.fur, 6) +
      tufts +
      beads,
  );
}

/** Marks the hood's own drawing in the other views as worn over the whole skull. */
export const hoodWorn = (
  k: Pick<Kit, "side" | "back"> & { id: CharacterId },
  svg: string,
) => fullHeadwear(k)?.wrap(svg) ?? svg;
