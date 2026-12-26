import { redesignOf } from "../champion-redesign/registry";
import { fullHeadwear } from "./full-headwear";
import type { Kit } from "./modern-designs";

/** The team's colors, from the costume that wears it. */
export interface FootballColors {
  shell: string;
  stripe: string;
  piping: string;
  decal: string;
}

/**
 * A football helmet on a redesigned head: its shell covers the skull down the
 * back and the roots of the ears, the brow edge up clear of the eyes. A
 * stripe over the crown, a star on each side, a dark padded rim, and the
 * chin strap hanging from its snap. Null on today's bodies, which keep theirs.
 */
export function footballHelmet(k: Kit, colors: FootballColors) {
  const on = fullHeadwear(k, { open: 6, nape: 0.74, thick: 4 });
  if (!on || !redesignOf(k.id)) return null;
  const down = (u: number) =>
    `M${on.at(u, 0.06).join(" ")}L${on.at(u, 0.97).join(" ")}`;
  const stripe = k.side
    ? k.line(on.round(0.88, -0.8, 0.86), colors.piping, 7) +
      k.line(on.round(0.88, -0.8, 0.86), colors.stripe, 4)
    : k.line(down(0), colors.piping, 9) + k.line(down(0), colors.stripe, 5);
  const decal = (u: number, v: number, r: number) => {
    const [x, y] = on.at(u, v);
    return (
      k.circle(x, y, r, colors.decal, k.ink, 0.7) +
      k.path(k.star(x, y, r * 0.72, 5), "#ffffff", "none", 0)
    );
  };
  const decals = k.side
    ? decal(-0.2, 0.44, 8)
    : decal(-0.6, 0.46, 6.4) + decal(0.6, 0.46, 6.4);
  const gloss = k
    .line(
      on.round(0.72, k.side ? 0.1 : -0.66, k.side ? 0.6 : -0.3),
      "#ffffff",
      2.4,
    )
    .replace("/>", ' opacity=".6"/>');
  const snap = (u: number) => {
    const [x, y] = on.at(u, 0.05);
    return (
      k.path(`M${x - 1.7} ${y}l.5 11h2.6l.5 -11Z`, "#f4f4f8", k.ink, 0.5) +
      k.circle(x, y, 2.2, "#c0c6d2", k.ink, 0.6)
    );
  };
  const snaps = k.back ? "" : k.side ? snap(0.06) : snap(-0.93) + snap(0.93);
  return on.wrap(
    k.path(on.outline, colors.shell, k.ink, 1.1) +
      stripe +
      decals +
      gloss +
      k.line(on.round(0.02, -0.98, 0.98), "#3a3a48", 3) +
      snaps,
  );
}
