import { smoothstep } from "../../../animation/fade-curves";
import { easeOut, hash, lerpColor, mix, span } from "../../fx-timing";
import { faded } from "../../signature/pens";
import {
  arc,
  limb,
  solidShape,
  stageAt,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../../signature/shapes";
import { PIECES } from "../moon-jar";
import {
  drawShard,
  goldSeams,
  PORCELAIN,
  shardPts,
  type GoldTone,
} from "../porcelain";
import type { MythicScene } from "../scene";
import { closing, jarSeen, lerp, OPENS } from "./gold-kit";

/**
 * Moon jar, direction B: the moon in the jar. It breaks and lets out the moon
 * it is named for: a mended moon rises behind the champion over banks of gold
 * cloud, and the jar's pieces fold into porcelain cranes that fly out past it.
 */
const LENGTH = 2.6;
const R = 57;
const MOON_SEAMS: Pt[][] = [
  [
    { x: -0.98, y: -0.18 },
    { x: -0.6, y: -0.34 },
    { x: -0.32, y: -0.2 },
    { x: 0.02, y: -0.42 },
    { x: 0.2, y: -0.98 },
  ],
  [
    { x: 0.02, y: -0.42 },
    { x: 0.42, y: -0.26 },
    { x: 0.66, y: -0.4 },
    { x: 0.94, y: -0.34 },
  ],
  [
    { x: -0.32, y: -0.2 },
    { x: -0.5, y: 0.2 },
    { x: -0.74, y: 0.36 },
    { x: -0.82, y: 0.57 },
  ],
  [
    { x: 0.42, y: -0.26 },
    { x: 0.6, y: 0.1 },
    { x: 0.98, y: 0.2 },
  ],
];
/** Cranes: where each ends, and its size. */
const CRANES = [
  { x: -148, y: -72, k: 0.94 },
  { x: -112, y: -86, k: 0.72 },
  { x: -86, y: -58, k: 1.02 },
  { x: 88, y: -60, k: 1.02 },
  { x: 118, y: -86, k: 0.74 },
  { x: 150, y: -66, k: 0.94 },
];

function moon(
  g: G,
  s: Stage,
  up: number,
  t: number,
  tone: GoldTone,
  plain: boolean,
) {
  const c = { x: 0, y: mix(-24, -57, up) },
    r = R * mix(0.55, 1, up),
    o = s.at(c),
    oval = (k: number, color: number, a = 1, dx = 0, dy = 0) =>
      g
        .fillStyle(color, a)
        .fillEllipse(
          o.x + dx * s.u,
          o.y + dy * s.u,
          2 * r * k * s.u,
          2 * r * k * s.u,
          48,
        );
  // Its light in the air, out to the sides where there is room for it.
  for (const k of plain ? [1.35] : [1.75, 1.45, 1.2])
    g.fillStyle(tone.light, 0.13 * up).fillEllipse(
      o.x,
      o.y,
      2 * r * k * s.u,
      2 * r * Math.min(1.02, k) * s.u,
      40,
    );
  oval(1.0, PORCELAIN.giltDark);
  oval(0.965, PORCELAIN.gilt);
  oval(0.9, lerpColor(PORCELAIN.white, tone.light, 0.42));
  oval(0.82, lerpColor(PORCELAIN.white, tone.light, 0.16), 1, -3, -3);
  // Its seas.
  if (!plain)
    for (const [mx, my, w, h] of [
      [-0.45, 0.02, 0.3, 0.2],
      [0.34, 0.24, 0.42, 0.22],
      [0.3, -0.66, 0.3, 0.14],
      [-0.42, -0.62, 0.22, 0.12],
    ])
      g.fillStyle(
        lerpColor(PORCELAIN.shade, tone.light, 0.35),
        0.6,
      ).fillEllipse(
        o.x + mx * r * s.u,
        o.y + my * r * s.u,
        2 * w * r * s.u,
        2 * h * r * s.u,
        20,
      );
  const own: Stage = {
    ...s,
    at: (p) => s.at({ x: c.x + p.x * r * 0.93, y: c.y + p.y * r * 0.93 }),
  };
  goldSeams(
    g,
    own,
    MOON_SEAMS,
    easeOut(span(t, OPENS + 0.1, 1.5)),
    1 - smoothstep(1.2, 1.7, t),
    tone,
    0.75,
  );
}

/** A bank of cloud in gold and porcelain, scrolled at its heads. */
function cloud(
  g: G,
  s: Stage,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  k: number,
  tone: GoldTone,
  plain: boolean,
) {
  if (k <= 0) return;
  const heads = [
      { u: -0.36, r: 0.5 },
      { u: -0.08, r: 0.78 },
      { u: 0.24, r: 0.62 },
      { u: 0.46, r: 0.36 },
    ],
    way = x < 0 ? -1 : 1,
    body: Pt[] = [
      { x: x - (way * w) / 2, y },
      ...heads.flatMap(({ u, r }) =>
        arc(
          { x: x + way * u * w, y: y - h * 0.18 },
          way * -r * h * 0.72,
          h * r * k,
          Math.PI * 1.02,
          Math.PI * 1.98,
          8,
        ).map((p) => ({
          x: x + way * u * w - (p.x - (x + way * u * w)) * -1,
          y: p.y,
        })),
      ),
      { x: x + (way * w) / 2, y },
      { x: x + way * w * 0.2, y: y + 3 },
      { x: x - way * w * 0.2, y: y + 3 },
    ];
  solidShape(g, body.map(s.at), PORCELAIN.white, PORCELAIN.giltDark, 2.4 * s.u);
  g.lineStyle(2 * s.u, PORCELAIN.gilt).strokePoints(body.map(s.at), true, true);
  for (const { u, r } of heads.slice(0, 3)) {
    const c = { x: x + way * u * w, y: y - h * 0.2 },
      curl = Array.from({ length: 15 }, (_, i) => {
        const a = Math.PI + (i / 14) * TAU * 1.15,
          q = mix(0.66, 0.14, i / 14) * r * h * k;
        return s.at({
          x: c.x + way * Math.cos(a) * q,
          y: c.y + Math.sin(a) * q * 0.95,
        });
      });
    if (!plain) g.lineStyle(3.4 * s.u, tone.light, 0.45).strokePoints(curl);
    g.lineStyle(1.6 * s.u, PORCELAIN.gilt).strokePoints(curl);
  }
}

/** A crane of three shards: `beat` its wings, facing `way`. */
function crane(
  g: G,
  s: Stage,
  c: Pt,
  k: number,
  way: number,
  beat: number,
  tone: GoldTone,
) {
  const p = turned(s.at(c), -way * 0.16, s.u * k),
    at = (u: number, v: number) => p(way * u, v),
    // Raised, level or down: the whole wing swings on its root.
    v = (h: number) => -2 - h * (0.42 + 0.58 * beat),
    wing = (near: boolean): Pt[] => {
      const d = near ? 0 : 8;
      return [
        at(7 + d, -2),
        at(6 + d, v(13)),
        at(0 + d, v(25)),
        at(-13 + d, v(34)),
        at(-12 + d, v(27)),
        at(-19 + d, v(25)),
        at(-16 + d, v(18)),
        at(-20 + d, v(14)),
        at(-14 + d, v(8)),
        at(-9 + d, -1),
      ];
    };
  solidShape(g, wing(false), PORCELAIN.shade, PORCELAIN.ink, 1.1 * s.u);
  // Neck, bill and body.
  solidShape(
    g,
    limb(
      [at(-15, 3), at(-5, 1), at(6, -1), at(14, -6), at(21, -7)],
      (q) =>
        (0.6 +
          4.6 * Math.sin(Math.PI * Math.min(1, q * 1.5)) * (q < 0.66 ? 1 : 0) +
          (q >= 0.6 ? 1.3 : 0)) *
        k *
        s.u,
      12,
    ),
    PORCELAIN.white,
    PORCELAIN.ink,
    1.1 * s.u,
  );
  g.fillStyle(PORCELAIN.gilt).fillPoints(
    [at(20, -9), at(28, -6.6), at(20, -5.4)],
    true,
  );
  g.fillStyle(tone.light).fillEllipse(
    at(20, -8.4).x,
    at(20, -8.4).y,
    3.6 * k * s.u,
    2.6 * k * s.u,
    8,
  );
  solidShape(g, wing(true), PORCELAIN.white, PORCELAIN.ink, 1.1 * s.u);
  g.lineStyle(1.7 * k * s.u, PORCELAIN.gilt).strokePoints([
    at(5, -3),
    at(4, v(13)),
    at(-2, v(23)),
    at(-12, v(31)),
  ]);
}

export const JAR_B: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 1.65,
  picture: 0.8,
  reach: { w: 348, h: 140, feet: 0.84 },
  seen: jarSeen,
  draw(under, front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc);
    closing(under, front, s, t, flat, tone, plain);
    const left = 1 - smoothstep(2.15, LENGTH, t),
      g = faded(under, left);
    if (t < OPENS - 0.02) return;
    const up = easeOut(span(t, OPENS - 0.02, 1.45));
    moon(
      faded(g, smoothstep(OPENS - 0.02, OPENS + 0.12, t)),
      s,
      up,
      t,
      tone,
      plain,
    );
    for (const [i, c] of [
      { x: 134, y: -31, w: 66, h: 26 },
      { x: 88, y: -20, w: 80, h: 34 },
      { x: 52, y: -7, w: 62, h: 25 },
    ].entries())
      for (const way of [-1, 1]) {
        const k = easeOut(
          span(t, OPENS + 0.12 + 0.1 * (2 - i), 1.5 + 0.1 * (2 - i)),
        );
        cloud(
          faded(g, smoothstep(0, 0.4, k)),
          s,
          { ...c, x: way * (c.x - 34 * (1 - k)) + 2 * Math.sin(t * 2 + i) },
          k,
          tone,
          plain,
        );
      }
    // The pieces: two or three fold into each crane.
    for (const [i, p] of PIECES.entries()) {
      const c = CRANES[i % CRANES.length],
        k = easeOut(span(t, OPENS, 1.34)),
        at = lerp(p.mid, c, k),
        gone = 1 - smoothstep(1.16, 1.32, t);
      if (gone <= 0) break;
      drawShard(
        faded(k < 0.16 ? front : under, gone),
        s,
        shardPts(
          p,
          { x: at.x - p.mid.x, y: at.y - p.mid.y },
          k * 4 * (hash(i) - 0.5),
          mix(1, 0.3, k),
        ),
        p.dark,
        plain,
      );
    }
    const birds = smoothstep(1.14, 1.32, t);
    if (birds > 0)
      for (const [i, c] of CRANES.entries()) {
        const way = Math.sign(c.x),
          on = t - 1.3;
        crane(
          faded(g, birds),
          s,
          {
            x: c.x + way * 5 * on,
            y: Math.max(-86, c.y - 3 * on + 2 * Math.sin(t * 4 + i)),
          },
          c.k * mix(0.7, 0.92, birds),
          way,
          Math.sin(t * 7.5 + i * 1.4) * 0.45 + 0.55,
          tone,
        );
      }
  },
};
