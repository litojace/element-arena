import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { easeOut, leave, life, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  arc,
  contactShadow,
  cutStar,
  disc,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import {
  drawPalaceFan,
  GOLD,
  HEART,
  LAPIS,
  RIM,
  TURQUOISE,
  type FanTimes,
} from "./palace-fan";

/**
 * Sun Dynasty's victory: the palace sun. A great half sun of gold rises on
 * the floor behind the winner, and its broad rays swing over it one by one,
 * as a palace fan opens. Then light runs back over their bands of turquoise
 * and lapis, and a long slim ray springs out wherever it passes.
 *
 * It is a treasure of the court, no god's sign: no wings, eye, ankh, scarab
 * or cobra (the owner's rule for 2.0: no gods, no signs of a faith).
 *
 * Seconds: the sun is up by 0.32 and the fan open by 0.84; the light runs
 * 0.88 to 1.4. From 1.8 the slim rays draw in and the fan shuts, and by 2.25
 * the sun has set where it rose.
 */
const LENGTH = 2.25;
const FAN: FanTimes = {
  opens: 0.32,
  open: 0.9,
  lit: [0.9, 1.4],
  shuts: 1.84,
  gone: 2.14,
};
/** When the sun begins to set. */
const SETS = 2;

/** Its rings, from the rim in: how far out, and in what. */
const RINGS: [number, number][] = [
  [0.95, GOLD.base],
  [0.72, GOLD.ink],
  [0.695, GOLD.lit],
  [0.56, GOLD.base],
  [0.34, GOLD.ink],
  [0.31, GOLD.lit],
];
function sun(g: G, s: Stage, plain: boolean) {
  const c = s.at(HEART),
    half = (r: number) =>
      arc(c, r * RIM * s.u, r * RIM * s.u, -Math.PI, 0, plain ? 16 : 26);
  solidShape(g, half(1), GOLD.shade, GOLD.ink, 1.7 * s.u);
  for (const [r, tone] of plain ? RINGS.slice(0, 3) : RINGS)
    g.fillStyle(tone).fillPoints(half(r), true);
  // Stones set round it.
  const n = plain ? 9 : 15;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * ((i + 0.5) / n),
      at = (r: number) =>
        [c.x + Math.cos(a) * r * s.u, c.y - Math.sin(a) * r * s.u] as const;
    g.fillStyle(GOLD.ink);
    disc(g, ...at(RIM * 0.835), 4.3 * s.u);
    g.fillStyle(i % 2 ? LAPIS.base : TURQUOISE.base);
    disc(g, ...at(RIM * 0.835), 3.2 * s.u);
    if (!plain) {
      g.fillStyle(i % 2 ? LAPIS.lit : TURQUOISE.lit);
      disc(g, ...at(RIM * 0.85), 1.3 * s.u);
    }
  }
}

/** Where the light has just been, small stars of it. */
function glints(g: G, s: Stage, t: number) {
  for (const [i, [x, y]] of [
    [104, -52],
    [62, -88],
    [-58, -90],
    [-106, -50],
  ].entries()) {
    const from = mix(...FAN.lit, 0.2 + 0.22 * i),
      on = life(t, from, from + 0.12, from + 0.16, from + 0.42),
      p = s.at({ x, y });
    if (on > 0)
      cutStar(
        g,
        p.x,
        p.y,
        9 * on * s.u,
        { ink: GOLD.ink, lit: 0xffffff, shade: GOLD.lit },
        on,
      );
  }
}

export const PALACE_SUN: DrawnVictory = {
  length: LENGTH,
  still: 1.62,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, flat = WORLD_ART.groundY, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      up = easeOut(span(t, 0, 0.32)) * leave(t, SETS, LENGTH),
      ground = aboveFloor(faded(under, span(t, 0, 0.08)), s.at(HEART).y),
      risen: Stage = {
        ...s,
        at: (p) => s.at({ x: p.x, y: p.y + (RIM + 3) * (1 - up) }),
      };
    softPool(
      under,
      s,
      { x: 0, y: 0, w: 74, flat },
      0xffc23a,
      0.42 * life(t, 0.1, 0.6, 1.85, 2.2),
      plain ? 4 : 8,
    );
    contactShadow(under, s, { x: 0, y: HEART.y, w: 2 * RIM + 10 }, up);
    drawPalaceFan(ground, risen, t, FAN, plain);
    // Its last arc fades as it goes under.
    sun(faded(ground, t < SETS ? 1 : span(up * RIM, 5, 13)), risen, plain);
    if (!plain) glints(under, s, t);
  },
};
