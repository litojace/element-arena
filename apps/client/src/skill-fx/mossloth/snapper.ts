import { mixColour } from "../../animation/colour-cycle";
import { TAU, type G } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import { GREEN } from "./moss";

/**
 * Mossloth's flytrap: two round lobes on one hinge, deep red inside with a few
 * hairs, and long pointed teeth along both rims that mesh as it snaps.
 */
const RED = 0xc62f45;
const DEEP = 0x8c1c37;
const HAIR = 0xffb3a8;
const TOOTH = 0xfff6e0;
const TEETH = 6;
/** Its teeth mesh at this gape: shut on something, its red still shows. */
export const CLENCHED = 0.27;

interface Lobe {
  /** A place on it: `u` along it from the hinge, `v` toward the other lobe. */
  at: (u: number, v: number) => Pt;
  long: number;
  /** How much of its inside is turned to us, 0 (shut) to 1. */
  shows: number;
  /** Its teeth stand between the other lobe's, not against them. */
  step: number;
}
const lobeOf = (
  p: Pt,
  long: number,
  way: number,
  side: 1 | -1,
  shows: number,
): Lobe => {
  const c = Math.cos(way),
    s = Math.sin(way);
  return {
    at: (u, v) => ({
      x: p.x + (c * u - s * v * side) * long,
      y: p.y + (s * u + c * v * side) * long,
    }),
    long,
    shows,
    step: side > 0 ? 0 : 0.5,
  };
};

/** An oval lying along the lobe, its middle `v` off the lobe's own line. */
const oval = (l: Lobe, u: number, v: number, half: number, deep: number) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU;
    return l.at(u + Math.cos(a) * half, v + Math.sin(a) * deep);
  });

function flesh(g: G, l: Lobe, color: number, alpha: number) {
  const back = oval(l, 0.5, -0.2, 0.52, 0.27),
    ink = Math.min(1.9, l.long * 0.12);
  g.lineStyle(ink * 2, GREEN.ink, alpha).strokePoints(back, true);
  g.fillStyle(mixColour(GREEN.leaf, color, 0.25), alpha).fillPoints(back, true);
  // Light on the round of its back.
  g.fillStyle(GREEN.lit, 0.8 * alpha).fillPoints(
    oval(l, 0.5, -0.36, 0.3, 0.045),
    true,
  );
  if (l.shows < 0.12) return;
  const deep = 0.21 * l.shows;
  g.fillStyle(DEEP, alpha).fillPoints(
    oval(l, 0.52, 0.04 - deep, 0.43, deep),
    true,
  );
  g.fillStyle(RED, alpha).fillPoints(
    oval(l, 0.55, 0.05 - deep * 0.8, 0.34, deep * 0.7),
    true,
  );
  if (l.long < 14) return;
  g.lineStyle(1.3, HAIR, 0.9 * alpha);
  for (const u of [0.36, 0.56, 0.76]) {
    const foot = l.at(u, 0.02 - deep * 1.1),
      end = l.at(u + 0.05, 0.02 - deep * 0.35);
    g.lineBetween(foot.x, foot.y, end.x, end.y);
  }
}

/** Long and pointed, fanned out round the rim toward the other lobe. */
function teeth(g: G, l: Lobe, alpha: number) {
  const all = Array.from({ length: TEETH }, (_, i) => {
    const k = (i + 0.35 + l.step) / TEETH,
      // Round the rim from near the hinge to over the tip.
      a = Math.PI * (0.92 - 0.86 * k),
      u = 0.5 + Math.cos(a) * 0.5,
      v = -0.2 + Math.sin(a) * 0.25,
      lean = 0.04 + 0.16 * k,
      far = 0.25 + 0.06 * Math.sin(k * Math.PI);
    return [l.at(u - 0.055, v), l.at(u + lean, v + far), l.at(u + 0.055, v)];
  });
  const ink = Math.min(1.4, l.long * 0.07);
  g.lineStyle(ink * 2, GREEN.ink, alpha);
  for (const t of all) g.strokePoints(t, true);
  g.fillStyle(TOOTH, alpha);
  for (const t of all) g.fillPoints(t, true);
}

/** Its head on a stalk, pointing up or `lean` off it: `gape` 0 is a
 * bud, CLENCHED has its teeth meshed and 1 is wide open. */
export function snapper(
  g: G,
  p: Pt,
  long: number,
  lean: number,
  gape: number,
  color: number,
  alpha: number,
) {
  if (long < 1.5 || alpha <= 0) return;
  const up = -Math.PI / 2 + lean,
    open = 0.04 + 0.72 * gape,
    lobes = ([1, -1] as const).map((side) =>
      lobeOf(p, long, up - open * side, side, clamp01(gape * 1.3)),
    );
  for (const l of lobes) flesh(g, l, color, alpha);
  // A bud has none yet.
  if (long > 9) for (const l of lobes) teeth(g, l, alpha);
}

/** A stalk with its leaves, from `foot` to `top`. */
export function stalk(
  g: G,
  foot: Pt,
  top: Pt,
  leaves: number,
  size: number,
  alpha: number,
) {
  g.lineStyle(5, GREEN.ink, alpha).lineBetween(foot.x, foot.y, top.x, top.y);
  g.lineStyle(2.6, GREEN.leaf, alpha).lineBetween(foot.x, foot.y, top.x, top.y);
  for (let i = 0; i < leaves; i++) {
    const t = i < 2 ? 0.28 : 0.62,
      side = i % 2 ? 1 : -1,
      from = {
        x: foot.x + (top.x - foot.x) * t,
        y: foot.y + (top.y - foot.y) * t,
      },
      tip = { x: from.x + side * size, y: from.y - size * 0.34 };
    leaf(
      g,
      from,
      { x: tip.x + side * 2, y: tip.y - 0.6 },
      size * 0.3 + 1.6,
      GREEN.ink,
      alpha,
      0.4,
    );
    leaf(g, from, tip, size * 0.3, i % 2 ? GREEN.shade : GREEN.lit, alpha, 0.3);
  }
}
