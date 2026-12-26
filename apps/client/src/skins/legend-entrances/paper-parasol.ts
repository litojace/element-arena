import { mix } from "../fx-timing";
import {
  arc,
  disc,
  solidShape,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/** Oiled paper in one colour, on bamboo ribs. */
export interface Paper {
  ink: number;
  base: number;
  lit: number;
  shade: number;
}
export const VERMILION: Paper = {
  ink: 0x4a0d18,
  base: 0xe23b3f,
  lit: 0xff7d68,
  shade: 0xa81f33,
};
export const INDIGO: Paper = {
  ink: 0x141a44,
  base: 0x3d58c4,
  lit: 0x7f9df2,
  shade: 0x283a8c,
};
const RING = { base: 0xfff3dc, shade: 0xdcc9c0 };
const BAMBOO = { ink: 0x3a1f10, base: 0xd9a253, lit: 0xffdf9c };

/** Where a parasol is, how it is held and how far it is open. */
export interface Held {
  /** Its middle on the stage. */
  at: Pt;
  /** Its size, 1 whole. */
  size: number;
  /** Which way its top points on the screen, in radians. */
  lean: number;
  /** How far its top is turned to us: 0 from the side, 1 straight at us. */
  facing: number;
  /** 0 shut to a stick, 1 stretched open. */
  open: number;
  /** How far it has turned round its own handle, in radians. */
  spin: number;
}

/** The length of a rib. */
const RIB = 47;
/** The janome, the "snake's eye": the pale ring, from the top to the rim. */
const JANOME = [0.44, 0.7] as const;

/**
 * A janome-gasa: a cone of paper on ribs round its handle, drawn from where
 * it is held, so it opens, turns and rolls as one solid thing.
 */
export function drawParasol(
  g: G,
  s: Stage,
  held: Held,
  paper: Paper,
  plain: boolean,
) {
  const ribs = plain ? 9 : 16,
    // How far each rib stands off the handle, and so the cone's two measures.
    wide = mix(0.09, 1.36, held.open),
    r = RIB * held.size * Math.sin(wide),
    deep = RIB * held.size * Math.cos(wide),
    side = Math.sqrt(1 - held.facing ** 2),
    ux = Math.cos(held.lean),
    uy = Math.sin(held.lean),
    /** `along` the handle toward the top, `across` it and toward us. */
    place = (along: number, across: number, near: number): Pt => {
      const a = along * side + near * held.facing;
      return s.at({
        x: held.at.x + ux * a - uy * across,
        y: held.at.y + uy * a + ux * across,
      });
    },
    top = place(deep * 0.5, 0, 0),
    rim = (i: number, k = 1): Pt => {
      const a = held.spin + (i / ribs) * TAU;
      return place(deep * (0.5 - k), Math.cos(a) * r * k, -Math.sin(a) * r * k);
    },
    edges = Array.from({ length: ribs }, (_, i) => rim(i)),
    pole = [place(-deep * 0.2, 0, 0), place(-RIB * 1.02 * held.size, 0, 0)];
  // The handle shows when it is seen from the side.
  if (side > 0.3) {
    g.lineStyle(6.4 * s.u * held.size, BAMBOO.ink).strokePoints(pole);
    g.lineStyle(3.4 * s.u * held.size, BAMBOO.base).strokePoints(pole);
  }
  /** Turned to us: its corners run the way the whole does seen from above. */
  const facing = (a: Pt, b: Pt) =>
      (a.x - top.x) * (b.y - top.y) - (a.y - top.y) * (b.x - top.x) > 0,
    panels = edges
      .map((a, i) => ({ i, a, b: edges[(i + 1) % ribs]! }))
      .map((p) => ({ ...p, near: facing(p.a, p.b) }))
      .sort((p, q) => Number(p.near) - Number(q.near)),
    lines = 1.7 * s.u;
  g.lineStyle(lines * 2, paper.ink);
  for (const { a, b } of panels) g.strokePoints([top, a, b], true, true);
  for (const { i, a, b, near } of panels) {
    // Light from the upper left, as everywhere, and each fold in two tones.
    const mid = { x: (a.x + b.x) / 2 - top.x, y: (a.y + b.y) / 2 - top.y },
      long = Math.hypot(mid.x, mid.y) || 1,
      light = (-mid.x * 0.6 - mid.y * 0.8) / long,
      tone = !near
        ? paper.shade
        : light > 0.55
          ? paper.lit
          : light < -0.5
            ? paper.shade
            : paper.base;
    g.fillStyle(tone).fillPoints([top, a, b], true);
    if (!near) continue;
    const [k0, k1] = JANOME,
      on = (p: Pt, k: number) => ({
        x: mix(top.x, p.x, k),
        y: mix(top.y, p.y, k),
      });
    g.fillStyle(light < -0.5 ? RING.shade : RING.base).fillPoints(
      [on(a, k0), on(b, k0), on(b, k1), on(a, k1)],
      true,
    );
    if (!plain || i % 2 === 0)
      g.lineStyle(1 * s.u, paper.ink, 0.62).strokePoints([on(a, 0.12), a]);
  }
  // The cap of dark paper tied over the top, and its cord.
  const cap = arc(top, 6 * held.size * s.u, 6 * held.size * s.u, 0, TAU, 12);
  solidShape(g, cap, 0x2a2238, paper.ink, 1.2 * s.u);
  disc(
    g.fillStyle(BAMBOO.lit),
    top.x - 1.4 * s.u,
    top.y - 1.6 * s.u,
    1.9 * s.u * held.size,
  );
}
