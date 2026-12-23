import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, pop, span } from "../fx-timing";
import {
  billow,
  contactShadow,
  cutStar,
  disc,
  limb,
  roundOff,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { aboveFloor } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * High Five (wins with a friend on 15 days, never sold; docs/party-wins.md):
 * "Two big paws meet right beside you". A teal bear's arm and a coral cat's,
 * the two charms of the Besties frame, reach up out of a puff of cloud each,
 * swing back and clap at the winner's right (the Trophy and the Clock-tower
 * stand at the left): the pair, its burst and its hearts all stay clear of the
 * winner, the name plate and the health bar.
 *
 * Seconds: the arms rise 0–0.34, clap at 0.5, bounce apart and rest paw to
 * paw 0.9–2.35. The burst fades, the arms sink whole into their clouds by
 * 2.8, and the clouds fade by 3.
 */
const LENGTH = 3;
const CLAP = 0.5;
const REST = 0.9;
const LEAVE = 2.35;

/** The floor's shade under the clouds, and where they hide what sinks. */
const FLOOR = 2;
const CLOUD_LINE = -6;
/** Where the paws meet: a step out from the winner, below the health bar. */
const MEET: Pt = { x: 97, y: -84 };
/** The burst opens a little above it, so its points show over the paws. */
const BURST: Pt = { x: MEET.x, y: MEET.y - 8 };
/** The paws' size, in the units they are drawn in. */
const PAW = 0.66;
/** The arms, clouds and bracelets, to match. */
const ARM = 0.78;
/** From the wrist down to the arm's end, which is always in the cloud. */
const ARM_LENGTH = 68;

interface Friend {
  /** Which way its back is: the bear's to the right, the cat's to the left. */
  back: -1 | 1;
  /** The wrist when the whole paw is in its cloud, raised to swing, at the clap, and bounced off. */
  under: Pt;
  raised: Pt;
  touch: Pt;
  apart: Pt;
  fur: number;
  shade: number;
  lit: number;
  ink: number;
}
const PAD = 0xfff4dc;
const BEAR: Friend = {
  back: 1,
  under: { x: 109, y: 38 },
  raised: { x: 113, y: -59 },
  touch: { x: 111, y: -66 },
  apart: { x: 113, y: -63 },
  fur: 0x5eead4,
  shade: 0x1f9c8b,
  lit: 0xc9fff4,
  ink: 0x0f4a44,
};
const CAT: Friend = {
  back: -1,
  under: { x: 73, y: 38 },
  raised: { x: 70, y: -59 },
  touch: { x: 83, y: -66 },
  apart: { x: 77, y: -63 },
  fur: 0xff8fa8,
  shade: 0xd14c6d,
  lit: 0xffdbe4,
  ink: 0x6e1f38,
};
const GOLD = { base: 0xffd65b, shade: 0xc98a1e, lit: 0xfff3c4, ink: 0x6f420f };
const CLOUD = { near: 0xf4f1fb, far: 0xd9d3ea, ink: 0x5b5478 };

/** An arm at one moment. */
interface Pose {
  wrist: Pt;
  /** The paw's lean toward the other one, in radians. */
  lean: number;
}
const easeInOut = (k: number) => k * k * (3 - 2 * k);
const between = (a: Pt, b: Pt, k: number): Pt => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});

function poseAt(f: Friend, t: number): Pose {
  const rise = easeOut(span(t, 0, 0.34)),
    swing = easeIn(span(t, 0.36, CLAP)),
    bounce =
      easeOut(span(t, CLAP + 0.05, 0.66)) *
      (1 - easeInOut(span(t, 0.66, REST))),
    leave = easeInOut(span(t, LEAVE, 2.8)),
    // Resting paw to paw, they breathe together.
    sway = Math.sin((t - REST) * 4.2) * 1.4 * span(t, REST, REST + 0.3);
  let wrist = between(f.under, f.raised, rise);
  wrist = between(wrist, f.touch, swing);
  wrist = between(wrist, f.apart, bounce);
  wrist = between(wrist, f.under, leave);
  return {
    wrist: { x: wrist.x, y: wrist.y + sway * (1 - leave) },
    lean: mix(mix(-0.32, 0.3, swing), 0.12, bounce) * (1 - leave),
  };
}

/** The puff each arm comes out of, on the floor: its lumps' outlines. */
function puffAt(s: Stage, t: number, f: Friend) {
  const k = pop(span(t, 0, 0.22)),
    lump = (dx: number, dy: number, rx: number, ry: number, seed: number) =>
      billow(rx * ARM * k, ry * ARM * k, seed, { roll: t * 0.8, n: 30 }).map(
        (p) =>
          s.at({
            x: f.under.x + f.back * dx * ARM + p.x,
            y: Math.min(3, (-9 + dy) * ARM * k + p.y),
          }),
      );
  return {
    far: lump(0, -4, 19, 11, 2),
    // The near half, in front of the arm: it is inside the cloud.
    near: lump(0, 2, 22, 9, 5),
    light: lump(4, -1, 13, 5, 7),
  };
}

/** One outline round `shapes` that lie side by side: their top and bottom. */
function outlineOf(shapes: Pt[][], columns = 48): Pt[] {
  const xs = shapes.flat().map((p) => p.x),
    from = Math.min(...xs),
    to = Math.max(...xs),
    top: Pt[] = [],
    bottom: Pt[] = [];
  for (let i = 0; i <= columns; i++) {
    const x = mix(from, to, i / columns),
      ys = shapes.flatMap((pts) =>
        pts.flatMap((p, n) => {
          const q = pts[(n + 1) % pts.length];
          if (p.x === q.x || (p.x - x) * (q.x - x) > 0) return [];
          return [mix(p.y, q.y, (x - p.x) / (q.x - p.x))];
        }),
      );
    if (!ys.length) continue;
    top.push({ x, y: Math.min(...ys) });
    bottom.push({ x, y: Math.max(...ys) });
  }
  return [...top, ...bottom.reverse()];
}

/** The arm from its cloud to the wrist, with its bracelet. */
function arm(g: G, s: Stage, f: Friend, pose: Pose, plain: boolean) {
  const base: Pt = { x: f.under.x, y: pose.wrist.y + ARM_LENGTH },
    elbow: Pt = {
      x: mix(base.x, pose.wrist.x, 0.5) + f.back * 4,
      y: mix(base.y, pose.wrist.y, 0.46),
    },
    line = [base, elbow, pose.wrist],
    /** Smooth down its length: marks across it read as seams at the bend. */
    half = (k: number) => mix(11.5, 8.5, k) * ARM,
    skin = (from: number, wide: number) =>
      limb(
        line.map((p) => ({ x: p.x + from, y: p.y })),
        (k) => half(k) * wide,
        plain ? 8 : 24,
      ).map(s.at);
  solidShape(g, skin(0, 1), f.shade, f.ink, 2.2 * s.u);
  g.fillStyle(f.fur).fillPoints(skin(-1.3, 0.76), true);
  if (!plain) g.fillStyle(f.lit, 0.75).fillPoints(skin(-3.6, 0.16), true);
  // Its friendship bracelet: three gold beads across the wrist.
  const l = Math.hypot(pose.wrist.x - elbow.x, pose.wrist.y - elbow.y) || 1,
    along = {
      x: (pose.wrist.x - elbow.x) / l,
      y: (pose.wrist.y - elbow.y) / l,
    },
    cuff = {
      x: pose.wrist.x - along.x * 6,
      y: pose.wrist.y - along.y * 6,
    };
  const u = s.u * ARM;
  for (const i of [-1, 1, 0]) {
    const p = s.at({
      x: cuff.x - along.y * 5 * i,
      y: cuff.y + along.x * 5 * i,
    });
    disc(g.fillStyle(GOLD.ink), p.x, p.y, 5.3 * u);
    disc(g.fillStyle(GOLD.shade), p.x, p.y, 3.9 * u);
    disc(g.fillStyle(GOLD.base), p.x - 0.5 * u, p.y - 0.7 * u, 2.9 * u);
    disc(g.fillStyle(0xffffff), p.x - 1.2 * u, p.y - 1.5 * u, 0.9 * u);
  }
}

/** The paw, palm to the front: three round fingers, a thumb and its pads. */
function paw(g: G, s: Stage, f: Friend, pose: Pose, squash: number) {
  const cos = Math.cos(pose.lean),
    sin = Math.sin(pose.lean),
    /** Paw space: the wrist at (0, 0), fingers up, the thumb outward. */
    at = (x: number, y: number): Pt => {
      const px = x * PAW * (1 - 0.16 * squash),
        py = y * PAW * (1 + 0.1 * squash);
      return s.at({
        x: pose.wrist.x - f.back * (px * cos - py * sin),
        y: pose.wrist.y + px * sin + py * cos,
      });
    },
    shape = (pts: [number, number][], per = 4) =>
      roundOff(
        pts.map(([x, y]) => ({ x, y })),
        per,
      ).map((p) => at(p.x, p.y)),
    round = (x: number, y: number, r: number, color: number, alpha = 1) => {
      const p = at(x, y);
      disc(g.fillStyle(color, alpha), p.x, p.y, r * PAW * s.u);
    };
  const palm: [number, number][] = [
    [-11, 3],
    [-19, -11],
    [-18, -25],
    [-8, -33],
    [8, -33],
    [18, -25],
    [19, -11],
    [11, 3],
  ];
  const fingers: [number, number, number][] = [
    [-13.5, -35, 8.2],
    [13.5, -35, 8.2],
    [0, -40, 8.8],
  ];
  const thumb: [number, number, number] = [-21, -15, 7];
  // One ink silhouette first, so no line runs between palm and fingers.
  for (const [x, y, r] of [...fingers, thumb]) round(x, y, r + 2.2, f.ink);
  solidShape(g, shape(palm), f.shade, f.ink, 2.2 * s.u);
  for (const [x, y, r] of [thumb, ...fingers]) {
    round(x, y, r, f.shade);
    round(x + 0.7 * f.back, y - 0.8, r * 0.86, f.fur);
  }
  g.fillStyle(f.fur).fillPoints(
    shape(palm.map(([x, y]) => [x * 0.9 + 0.8 * f.back, y * 0.92 - 1.6])),
    true,
  );
  // The pads: one big, one on each finger.
  const pad: [number, number][] = [
    [-10, -8],
    [-8, -17],
    [0, -21],
    [8, -17],
    [10, -8],
    [0, -5],
  ];
  g.fillStyle(f.shade, 0.55).fillPoints(
    shape(pad.map(([x, y]) => [x * 1.12, y * 1.02 + 0.8])),
    true,
  );
  g.fillStyle(PAD).fillPoints(shape(pad), true);
  for (const [x, y, r] of fingers) round(x * 0.95, y + 0.6, r * 0.5, PAD);
  round(-12.5, -28, 1.7, f.lit);
}

/**
 * The clap's burst: a star of cut points behind the paws, lit from above. It
 * fades at its full size before the paws sink away from it.
 */
function burst(g: G, s: Stage, t: number, plain: boolean) {
  const open = pop(span(t, CLAP - 0.02, CLAP + 0.16)),
    settle = easeInOut(span(t, 0.7, 1.15)),
    a = 1 - span(t, LEAVE - 0.35, LEAVE + 0.05),
    k = open * mix(1, 0.94, settle);
  if (k <= 0.02 || a <= 0) return;
  const corners = 24,
    pts = Array.from({ length: corners }, (_, i) => {
      const turn = (i / corners) * TAU + 0.13 + t * 0.1,
        r = (i % 2 ? 23 : 34 * mix(0.88, 1.08, hash(i + 4))) * k;
      return s.at({
        x: BURST.x + Math.cos(turn) * r,
        y: BURST.y + Math.sin(turn) * r * 1.12,
      });
    }),
    middle = s.at(BURST);
  solidShape(g, pts, GOLD.base, GOLD.ink, 1.8 * s.u, a);
  // Each point's far side is in shade, its near side catches the light.
  const facet = (color: number, alpha: number, tip: Pt, side: Pt) =>
    g
      .fillStyle(color, alpha * a)
      .fillTriangle(middle.x, middle.y, tip.x, tip.y, side.x, side.y);
  for (let i = 0; i < corners; i += 2) {
    const after = pts[(i + 1) % corners],
      before = pts[(i + corners - 1) % corners],
      lower = after.x + after.y > before.x + before.y;
    facet(0xf59a3c, 1, pts[i], lower ? after : before);
    if (!plain) facet(GOLD.lit, 0.55, pts[i], lower ? before : after);
  }
  if (plain) return;
  // One ring of air runs out from the clap.
  const ring = easeOut(span(t, CLAP, 0.9));
  if (ring > 0 && ring < 1) {
    g.lineStyle(3.4 * (1 - ring) * s.u, 0xffffff, 0.8 * (1 - ring) * a);
    g.strokeEllipse(
      middle.x,
      middle.y,
      mix(46, 72, ring) * s.u,
      mix(40, 64, ring) * s.u,
      30,
    );
  }
}

/** A plump heart round (x, y), `r` to its side, tilted by `turn`. */
function heart(
  g: G,
  p: Pt,
  r: number,
  turn: number,
  { color, ink }: { color: number; ink: number },
  line: number,
  a: number,
) {
  const cos = Math.cos(turn),
    sin = Math.sin(turn),
    pts = Array.from({ length: 22 }, (_, i) => {
      const u = (i / 22) * TAU,
        x = (16 * Math.sin(u) ** 3) / 16,
        y =
          -(
            13 * Math.cos(u) -
            5 * Math.cos(2 * u) -
            2 * Math.cos(3 * u) -
            Math.cos(4 * u)
          ) / 16;
      return {
        x: p.x + (x * cos - y * sin) * r,
        y: p.y + (x * sin + y * cos) * r,
      };
    });
  solidShape(g, pts, color, ink, line, a);
  disc(
    g.fillStyle(0xffffff, 0.9 * a),
    p.x - 0.42 * r,
    p.y - 0.36 * r,
    0.17 * r,
  );
}

/** Hearts and stars rise from the clap, spread a little and drift down. */
function confetti(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 6 : 16;
  for (let i = 0; i < n; i++) {
    const age = t - CLAP - 0.02 - 0.05 * hash(i + 40);
    if (age <= 0) continue;
    const far = mix(32, -22, (i + 0.5) / n + 0.3 * (hash(i + 11) - 0.5)),
      x = MEET.x + far * (1 - Math.exp(-2.6 * age)) + Math.sin(age * 3 + i) * 3,
      y = MEET.y - 14 - mix(54, 88, hash(i + 23)) * age + 34 * age * age,
      fade =
        Math.min(1, age * 8) *
        (1 - span(t, 1.75 + 0.35 * hash(i + 7), 2.35 + 0.35 * hash(i + 7)));
    if (fade <= 0 || y > -6) continue;
    const p = s.at({ x, y }),
      r = mix(4.6, 7.4, hash(i + 31)) * pop(span(age, 0, 0.3)) * s.u;
    if (r <= 0.6 * s.u) continue;
    if (i % 4 === 0)
      cutStar(
        g,
        p.x,
        p.y,
        r * 1.25,
        { ink: GOLD.ink, lit: GOLD.lit, shade: GOLD.base },
        fade,
        Math.sin(age * 2.4 + i) * 0.6,
      );
    else {
      const { fur: color, ink } = i % 4 === 2 ? BEAR : CAT,
        turn = Math.sin(age * 3 + i * 2) * 0.45;
      heart(g, p, r, turn, { color, ink }, 1.4 * s.u, fade);
    }
  }
}

export const HIGH_FIVE: DrawnVictory = {
  length: LENGTH,
  still: 1.05,
  reach: { w: 300, h: 230, feet: 0.66 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      // The arms are whole all the time: the clouds hide what is in them.
      out = aboveFloor(under, s.at({ x: 0, y: CLOUD_LINE }).y),
      // The clouds go as one picture: first their lines and lumps melt into
      // a single shape, then that shape fades.
      lines = 1 - span(t, 2.74, 2.82),
      cloud = 1 - span(t, 2.82, LENGTH),
      squash = Math.max(0, 1 - Math.abs(t - CLAP - 0.02) / 0.09),
      glow =
        span(t, CLAP, CLAP + 0.15) * (1 - span(t, LEAVE - 0.2, LEAVE + 0.3));
    softPool(
      under,
      s,
      { x: MEET.x - 6, y: FLOOR, w: 100, flat },
      GOLD.base,
      0.6 * glow,
      plain ? 4 : 11,
    );
    const friends = [BEAR, CAT].map((f) => ({
      f,
      pose: poseAt(f, t),
      puff: puffAt(s, t, f),
    }));
    for (const { f } of friends)
      contactShadow(
        under,
        s,
        { x: f.under.x, y: FLOOR, w: 40 },
        span(t, 0, 0.22) * cloud,
      );
    burst(under, s, t, plain);
    confetti(under, s, t, plain);
    if (lines < 1)
      under
        .fillStyle(CLOUD.near, cloud)
        .fillPoints(
          outlineOf(friends.flatMap(({ puff }) => [puff.far, puff.near])),
          true,
        );
    const lump = (pts: Pt[], tone: number) =>
      solidShape(under, pts, tone, CLOUD.ink, 1.6 * s.u, lines);
    for (const { f, pose, puff } of friends) {
      if (lines > 0) lump(puff.far, CLOUD.far);
      arm(out, s, f, pose, plain);
    }
    for (const { f, pose } of friends) paw(out, s, f, pose, squash);
    if (lines > 0)
      for (const { puff } of friends) {
        lump(puff.near, CLOUD.near);
        under.fillStyle(0xffffff, lines).fillPoints(puff.light, true);
      }
  },
};
