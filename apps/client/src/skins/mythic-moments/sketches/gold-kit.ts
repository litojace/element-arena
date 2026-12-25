import { smoothstep } from "../../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../../fx-timing";
import { faded, heldOn } from "../../signature/pens";
import {
  contactShadow,
  curveAt,
  limb,
  softPool,
  solidShape,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../../signature/shapes";
import { bands, lipAndFoot, onJar, PIECES, SEAMS } from "../moon-jar";
import {
  cameIn,
  drawShard,
  goldSeams,
  PORCELAIN,
  shardPts,
  type GoldTone,
} from "../porcelain";

/** What the two directions of each Goldmend scene are built with (sketches). */
export const SHUT = 0.56,
  OPENS = 0.92;
/** The champion fades out behind the last pieces and is back as it breaks. */
export const jarSeen = (t: number) =>
  1 - smoothstep(0.36, 0.44, t) + smoothstep(OPENS - 0.01, OPENS + 0.06, t);

/** The jar's pieces come in along the floor from far out on both sides and
 *  close round the champion; gold mends them. Over the champion only once
 *  they are past the next one. */
export function closing(
  under: G,
  front: G,
  s: Stage,
  t: number,
  flat: number,
  tone: GoldTone,
  plain: boolean,
) {
  const glow = Math.sin(Math.PI * span(t, 0.5, OPENS + 0.3)),
    whole =
      smoothstep(0.46, 0.62, t) *
      (1 - smoothstep(OPENS - 0.02, OPENS + 0.05, t));
  softPool(
    under,
    s,
    { x: 0, y: 2, w: 118, flat },
    tone.light,
    0.32 * glow,
    plain ? 3 : 6,
  );
  contactShadow(
    under,
    s,
    { x: 0, y: 1, w: 52 },
    0.9 * span(t, 0.35, SHUT) * (1 - smoothstep(OPENS, OPENS + 0.2, t)),
  );
  if (t < OPENS)
    for (const [i, p] of PIECES.entries()) {
      const k = cameIn(t, i, PIECES.length, 0, SHUT),
        out = 1 - k,
        way = p.mid.x >= 0 ? 1 : -1;
      if (k <= 0) continue;
      const off = {
          x: (way * (128 + 34 * hash(i + 2)) - p.mid.x) * out,
          y:
            (-34 - 40 * hash(i + 4) - p.mid.y) * out -
            26 * Math.sin(Math.PI * k) * hash(i + 1),
        },
        pen = Math.abs(p.mid.x + off.x) < 72 ? front : under;
      drawShard(
        faded(pen, smoothstep(0, 0.3, k)),
        s,
        shardPts(p, off, out * 3.4 * way),
        p.dark,
        plain,
      );
    }
  if (whole <= 0) return;
  const gold = faded(front, whole),
    glaze = heldOn(gold, onJar(s));
  if (!plain) bands(glaze, s, span(t, 0.58, 0.76), tone);
  goldSeams(glaze, s, SEAMS, easeOut(span(t, 0.48, 0.78)), glow, tone, 0.72);
  lipAndFoot(gold, s, tone);
}

/** A branch of gold along `line`, `grown` of the way, `wide` at its root. */
export function goldBranch(
  g: G,
  s: Stage,
  line: Pt[],
  grown: number,
  wide: number,
  tone: GoldTone,
  glow: number,
) {
  if (grown <= 0.02) return;
  const n = 14,
    run = Array.from({ length: n + 1 }, (_, i) =>
      curveAt(line, (i / n) * grown),
    ).map(s.at),
    half = (k: number) => Math.max(0.5, wide * (1 - 0.82 * k * grown)) * s.u;
  if (glow > 0)
    g.fillStyle(tone.light, 0.35 * glow).fillPoints(
      limb(run, (k) => half(k) + 4 * s.u, n),
      true,
    );
  solidShape(
    g,
    limb(run, half, n),
    PORCELAIN.gilt,
    PORCELAIN.giltDark,
    1.5 * s.u,
  );
  // Light along its upper left, shade under it.
  g.lineStyle(
    Math.max(0.8, wide * 0.42) * s.u,
    PORCELAIN.spark,
    0.9,
  ).strokePoints(
    run.map((p, i) => ({
      x: p.x - half(i / n) * 0.3,
      y: p.y - half(i / n) * 0.34,
    })),
  );
  g.lineStyle(Math.max(0.7, wide * 0.3) * s.u, 0xc98f22, 0.75).strokePoints(
    run.map((p, i) => ({
      x: p.x + half(i / n) * 0.4,
      y: p.y + half(i / n) * 0.5,
    })),
  );
}

/** A blossom of five porcelain petals, its heart the element's light. */
export function blossom(
  g: G,
  s: Stage,
  c: Pt,
  r: number,
  turn: number,
  tone: GoldTone,
  plain: boolean,
) {
  if (r <= 0.3) return;
  const o = s.at(c);
  for (let i = 0; i < 5; i++) {
    const p = turned(o, turn + (i / 5) * TAU, s.u * r);
    solidShape(
      g,
      [
        p(0, 0.1),
        p(-0.5, -0.42),
        p(-0.42, -0.92),
        p(0, -1.05),
        p(0.42, -0.92),
        p(0.5, -0.42),
      ],
      i > 1 && i < 4 ? PORCELAIN.shade : PORCELAIN.white,
      PORCELAIN.ink,
      1.05 * s.u,
    );
    if (!plain)
      g.lineStyle(0.9 * s.u, PORCELAIN.gilt).strokePoints([
        p(0, -0.2),
        p(0, -0.72),
      ]);
  }
  g.fillStyle(PORCELAIN.giltDark).fillEllipse(
    o.x,
    o.y,
    0.78 * r * s.u,
    0.78 * r * s.u,
    12,
  );
  g.fillStyle(tone.light).fillEllipse(
    o.x,
    o.y,
    0.56 * r * s.u,
    0.56 * r * s.u,
    12,
  );
  g.fillStyle(tone.hot).fillEllipse(
    o.x - 0.08 * r * s.u,
    o.y - 0.1 * r * s.u,
    0.26 * r * s.u,
    0.26 * r * s.u,
    8,
  );
}

/** Gilt round a shard. */
export function giltEdge(g: G, pts: Pt[], s: Stage, wide = 1.6) {
  g.lineStyle((wide + 1.4) * s.u, PORCELAIN.giltDark).strokePoints(
    pts,
    true,
    true,
  );
  g.lineStyle(wide * s.u, PORCELAIN.gilt).strokePoints(pts, true, true);
}
export const lerp = (a: Pt, b: Pt, k: number): Pt => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});
