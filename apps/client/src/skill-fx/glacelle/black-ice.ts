import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import { hold, type Moment } from "../../ultimate-fx/held";
import {
  SQ,
  floorRing,
  landingOf,
  onRing,
  type Pt,
} from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { rimed } from "./rimed";
import { edgeLeft } from "../../ultimate-fx/floor-edge";

/**
 * Black Ice: "Black ice at your aim: enemies on it slide about." One dark
 * sheet, polished flat: a broken white lip of rime round it, the sky lying on
 * it in slanting bands, a few hairline cracks. When it is over it splits
 * along them into plates that slide apart and melt.
 */
/** Its tones, from her colour or the one her skin gives. */
const tonesOf = (color: number) => ({
  ink: mixColour(color, 0x000d1e, 0.93),
  deep: mixColour(color, 0x0a1c36, 0.9),
  face: mixColour(color, 0x072040, 0.8),
  sky: mixColour(color, 0xb5c4e2, 0.5),
  rime: mixColour(color, 0xffffff, 0.82),
  /** The rime's shaded foot. */
  shade: mixColour(color, 0x6f8bb0, 0.5),
});
type Tones = ReturnType<typeof tonesOf>;
/** Seconds to split and melt. */
const MELTS = 0.5;
const PLATES = 7;

/** Where crack `i` runs, as an angle: uneven, the same every frame. */
const crackAt = (seed: number, i: number) =>
  ((i + 0.55 * hash(seed + i * 2.3)) / PLATES) * TAU;

/** The sheet's edge from angle `a0` to `a1`, chipped, never past `r`. */
const rim = (at: Pt, r: number, a0: number, a1: number, seed: number) => {
  const n = Math.max(3, Math.round(((a1 - a0) / TAU) * 44));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n,
      own = hash(seed + (Math.round((a / TAU) * 44) % 44) * 1.7);
    return onRing(at.x, at.y, r * (1 - 0.055 * own), a);
  });
};

/** The sky on the polished sheet: slanting bands, ending at its edge. */
function sky(
  g: G,
  at: Pt,
  r: number,
  tones: Tones,
  alpha: number,
  slide: number,
) {
  for (const [off, wide, share] of [
    [-0.46, 0.2, 0.34],
    [-0.12, 0.07, 0.3],
    [0.42, 0.13, 0.2],
  ]) {
    const mid = off + slide,
      // A band across a circle, its ends on the circle, then leant over.
      end = (u: number) => Math.sqrt(Math.max(0, 0.84 ** 2 - u * u)),
      spot = (u: number, v: number) => ({
        x: at.x + (u * 0.82 + v * 0.5) * r * 0.98,
        y: at.y + (v * 0.82 - u * 0.5) * r * 0.98 * SQ,
      }),
      a = mid - wide / 2,
      b = mid + wide / 2;
    g.fillStyle(tones.sky, share * alpha).fillPoints(
      [spot(a, -end(a)), spot(b, -end(b)), spot(b, end(b)), spot(a, end(a))],
      true,
    );
  }
}

interface Sheet {
  at: Pt;
  r: number;
  seed: number;
  tones: Tones;
}
function drawSheet(fx: Fx, { held, age, gone }: Moment<Sheet>) {
  const { at, r, seed, tones } = held,
    // It freezes outward from the aim, quickly: it hurts at once.
    grown = smoothstep(-0.03, 0.14, age),
    alpha = 1 - smoothstep(0.35, 1, gone),
    // Under every shadow, ring and warning: they show on the ice.
    g = fx.ground;
  if (!gone) {
    fx.essential(() => {
      const inner = rim(at, r * 0.92 * grown, 0, TAU, seed + 9);
      sheet(g, inner, at, tones, 1);
      lip(g, rim(at, r * grown, 0, TAU, seed), inner, tones);
      floorRing(g, at, r * grown, 2, tones.rime, 0.9);
    });
    sky(
      g,
      at,
      r * 0.9 * grown,
      tones,
      1,
      fx.reduced ? 0 : 0.05 * Math.sin(age * 1.6),
    );
    cracks(g, at, r * grown, seed, tones, smoothstep(0.05, 0.4, age));
    return;
  }
  // The light on it and its edge go as it splits, not in one frame.
  sky(g, at, r * 0.9, tones, 1 - smoothstep(0, 0.4, gone), 0);
  floorRing(g, at, r, 2, tones.rime, 0.9 * edgeLeft(gone * MELTS));
  // Plates, each sliding out a little and shrinking as it melts.
  for (let i = 0; i < PLATES; i++) {
    const a0 = crackAt(seed, i),
      a1 = i === PLATES - 1 ? crackAt(seed, 0) + TAU : crackAt(seed, i + 1),
      mid = (a0 + a1) / 2,
      out = 9 * smoothstep(0, 0.6, gone),
      centre = onRing(at.x, at.y, out, mid),
      heart = onRing(centre.x, centre.y, r * 0.55, mid),
      small = 1 - 0.3 * smoothstep(0.2, 1, gone),
      piece = (size: number) =>
        [centre, ...rim(centre, r * size, a0 + 0.02, a1 - 0.02, seed)].map(
          (p) => ({
            x: heart.x + (p.x - heart.x) * small,
            y: heart.y + (p.y - heart.y) * small,
          }),
        );
    g.lineStyle(3, tones.rime, alpha).strokePoints(piece(0.98), true, true);
    sheet(g, piece(0.95), centre, tones, alpha);
  }
}

/**
 * The broken lip of rime between the sheet's edge and the true one: a ring,
 * so nothing white lies under the dark ice and what is under it shows.
 */
function lip(g: G, outer: Pt[], inner: Pt[], tones: Tones) {
  const ring = [...outer, ...[...inner].reverse()];
  g.fillStyle(tones.rime, 1).fillPoints(ring, true);
  // Its near side is thicker than it is wide: a shaded foot.
  g.lineStyle(2.4, tones.shade, 1).strokePoints(
    outer.slice(3, 20).map((p) => ({ x: p.x, y: p.y - 0.6 })),
    false,
  );
}

/**
 * The dark sheet itself: near black at its edge, clearer inside, and thin
 * enough that a warning under it still shows.
 */
function sheet(g: G, outline: Pt[], at: Pt, tones: Tones, alpha: number) {
  g.fillStyle(tones.deep, 0.66 * alpha).fillPoints(outline, true);
  g.fillStyle(tones.face, 0.34 * alpha).fillPoints(
    outline.map((p) => ({
      x: at.x + (p.x - at.x) * 0.8 - 2,
      y: at.y + (p.y - at.y) * 0.8 - 2,
    })),
    true,
  );
}

/** Hairlines from the middle, bent once: where it will split. */
function cracks(
  g: G,
  at: Pt,
  r: number,
  seed: number,
  tones: Tones,
  shown: number,
) {
  g.lineStyle(1.3, tones.rime, 0.75 * shown);
  for (let i = 0; i < PLATES; i++) {
    const a = crackAt(seed, i),
      knee = onRing(at.x, at.y, r * 0.5 * shown, a + 0.12),
      end = onRing(at.x, at.y, r * 0.93 * shown, a);
    g.strokePoints([at, knee, end], false);
  }
}

/** The true edge, and rime creeping in to it from the aim. */
function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  color: number,
  k: number,
) {
  const fx = fxFor(g.scene),
    tones = tonesOf(color),
    at = landingOf(a, x, y, angle, aimX, aimY),
    shown = smoothstep(-0.2, 0.5, k);
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(tones.deep, 0.3 * shown)
      .fillEllipse(at.x, at.y, a.radius * 2 * k, a.radius * 2 * SQ * k, 48);
    floorRing(fx.floorSolid, at, a.radius, 5, tones.ink, 0.6 * shown);
    floorRing(fx.floorSolid, at, a.radius, 2.4, tones.rime, shown);
  });
}

export const blackIce: MoveFx = {
  windup,
  hit: rimed(3, 9),
  zone: (g, z: Zone) =>
    hold<Sheet>(
      g.scene,
      `black-ice:${z.id}`,
      {
        at: { x: z.x, y: z.y },
        r: z.radius,
        seed: hash(z.id) * 90,
        tones: tonesOf(z.color),
      },
      MELTS,
      drawSheet,
    ),
};
