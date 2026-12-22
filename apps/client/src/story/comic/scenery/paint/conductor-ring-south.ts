/**
 * The Conductor Ring's south side at dawn (chapter 7, panel 17): the long
 * road out to the hills, and the stair that goes down to it.
 */
import { FRAME, HORIZON, ROAD_TOP } from "../vale-frame";
import { bloom, css, fbm, hex, ink, mix, rng, type Ctx } from "./brush";
import { plate, slab, stormShade, underfoot } from "./coilworks-form";
import { copperBarrier, hazardBand } from "./coilworks-machines";
import { COIL, type StormLight } from "./coilworks-palette";
import { cloudBank, type CloudLight } from "./cloud-sea";
import { skyDome } from "./coilworks-sky";
import { chair } from "./coilworks-stage";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Dawn's light on the steel: warm from the east, little from the west. */
const DAWN: StormLight = { west: 0.25, east: 0.8 };
/** The land to the south, before the sun is on it. */
const DUSK = hex("#4b4a72");
/** The same light on the clouds over the hills: the sun is up in the east. */
const DAWN_CLOUD: CloudLight = {
  side: 1,
  haze: hex("#f0b99c"),
  cloudLit: hex("#ffe2b8"),
  cloud: hex("#cfa3b8"),
  cloudShade: hex("#a892ba"),
};
/** What the storm left: one long bank behind another, their feet behind the hills. */
function dawnBanks(c: Ctx) {
  for (const [y, s, near, seed] of [
    [HY - 66, 34, 0.3, 611],
    [HY - 8, 48, 0.85, 733],
  ])
    cloudBank(c, { y, wander: 20, s, near, seed }, DAWN_CLOUD, 0, W);
}

/** Dawn to the south: the long road they all came by, out to the hills. */
export function south(c: Ctx) {
  skyDome(c, HY, "dawn");
  dawnBanks(c);
  const lit = hex("#e8b98c");
  for (const [i, [y, amp, k]] of (
    [
      [HY - 20, 60, 0.3],
      [HY + 34, 44, 0.52],
      [HY + 92, 34, 0.72],
      [HY + 168, 26, 0.86],
    ] as const
  ).entries()) {
    const topAt = (x: number) =>
      y - fbm(x / 520, 5.3 * i, 71 + i, 3) * amp * 2 + amp;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) c.lineTo(x, topAt(x));
    c.lineTo(W, H);
    c.closePath();
    const g = c.createLinearGradient(0, y - amp, 0, y + 130);
    g.addColorStop(0, css(mix(lit, DUSK, k)));
    g.addColorStop(1, css(mix(COIL.haze, DUSK, k)));
    c.fillStyle = g;
    c.fill();
    ink(c, 1.4, 0.3);
  }
  copses(c);
  road(c);
}

/** Round trees and hedges on the hills, paler with distance. */
function copses(c: Ctx) {
  const r = rng(903);
  for (let i = 0; i < 150; i++) {
    const t = (i / 150) ** 1.3,
      x = r() * W,
      y = HY + 26 + t * 270,
      s = 9 + t * 34;
    const tone = mix(hex("#7a6f86"), hex("#3c4562"), t);
    const crowns = Array.from(
      { length: 3 + Math.floor(r() * 4) },
      (_, k): [number, number, number] => [
        x + (k - 1.5) * s * 0.9,
        y - s * (0.4 + r() * 0.35),
        s * (0.62 + r() * 0.3),
      ],
    );
    // One line round the whole clump, then its leaves, lit from the east.
    for (const [px, py, pr] of crowns) {
      c.beginPath();
      c.arc(px, py, pr, 0, Math.PI * 2);
      ink(c, 2 + t * 2, 0.55);
    }
    for (const [px, py, pr] of crowns) {
      c.beginPath();
      c.arc(px, py, pr, 0, Math.PI * 2);
      c.fillStyle = css(tone);
      c.fill();
    }
    for (const [px, py, pr] of crowns)
      bloom(
        c,
        px + pr * 0.3,
        py - pr * 0.3,
        pr * 0.6,
        pr * 0.5,
        hex("#e8b98c"),
        0.4,
      );
  }
}

/** The road south: from the stair's foot, winding, to a thread on the hills. */
function road(c: Ctx) {
  const mid = (t: number): [number, number] => [
    2860 + Math.sin(t * 7.4 + 0.4) * 330 * t ** 0.9 - 130 * (1 - t),
    HY + 8 + (H - HY) * t ** 1.5,
  ];
  const n = 70;
  const left: [number, number][] = [],
    right: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      [x, y] = mid(t),
      w = 3 + 120 * t ** 1.6;
    left.push([x - w, y]);
    right.push([x + w, y]);
  }
  plate(
    c,
    [...left, ...right.reverse()],
    mix(hex("#e6c59c"), COIL.haze, 0.25),
    {
      line: 2,
      foot: 0.2,
      grain: 0.5,
    },
  );
}

/**
 * Where the stair starts down from the deck, how each step falls, and how far
 * its back edge lies over from its front one: up, and to the right, so every
 * riser shows.
 */
const STAIR = {
  x: 2370,
  y: H * ROAD_TOP + 54,
  going: 78,
  rise: 32,
  steps: 16,
  back: [58, -104],
} as const;

type Pt = [number, number];
/** A line on the stair, from its front edge, carried over to its back one. */
const across = (from: Pt, to: Pt): Pt[] => {
  const [dx, dy] = STAIR.back;
  return [from, to, [to[0] + dx, to[1] + dy], [from[0] + dx, from[1] + dy]];
};

/** One step: the riser down from the step before, its tread, its edge. */
function step(c: Ctx, i: number) {
  const { x, y, going, rise } = STAIR;
  const sx = x + i * going,
    sy = y + (i + 1) * rise;
  plate(c, across([sx, sy - rise], [sx, sy]), mix(COIL.steelDeep, DUSK, 0.35), {
    line: 1.8,
    foot: 0.3,
    round: 0.2,
    grain: 0.4,
    storm: DAWN,
  });
  plate(
    c,
    across([sx, sy], [sx + going, sy]),
    mix(COIL.steel, COIL.steelLit, 0.4),
    {
      line: 1.8,
      brushed: "along",
      foot: 0.1,
      round: 0.15,
      storm: DAWN,
    },
  );
  nosing(c, sx + going, sy);
}

/** The worn yellow strip along a step's edge, where a foot goes over it. */
const nosing = (c: Ctx, x: number, y: number) =>
  plate(c, across([x - 13, y], [x, y]), COIL.hazard, {
    line: 1.6,
    grain: 0.6,
    round: 0.2,
    foot: 0.1,
  });

/** The south stair from the side: the deck, then its steps down to the right. */
export function stair(c: Ctx) {
  const { x, y, going, rise, steps } = STAIR;
  const [over, up] = STAIR.back;
  const back = y + up;
  // The far barrier along the deck, stopping at the stair's head.
  copperBarrier(c, -20, back + 10, x + over + 8, 120, 11);
  plate(
    c,
    [
      [-20, back],
      [x + over, back],
      [x, y],
      [-20, y],
    ],
    COIL.steel,
    {
      line: 2.6,
      grain: 0.7,
      brushed: "along",
      foot: 0.1,
      pattern: (p) => {
        for (let k = 0; k < 13; k++) {
          p.beginPath();
          p.moveTo(k * 206 - 50 + over, back);
          p.lineTo(k * 206 - 50, y);
          ink(p, 2, 0.45);
        }
        p.beginPath();
        p.moveTo(-20, back + 42);
        p.lineTo(x + over, back + 42);
        ink(p, 2, 0.45);
      },
    },
  );
  for (let i = 0; i < steps; i++) step(c, i);
  nosing(c, x, y);
  hazardBand(c, -20, y, x + 20, 30);
  // What carries it, facing us: the deck's wall and the stair's side are one
  // sheet, cut to the steps.
  const side: Pt[] = [
    [-20, y + 30],
    [x, y + 30],
  ];
  for (let i = 0; i < steps; i++) {
    const sx = x + i * going,
      sy = y + (i + 1) * rise;
    side.push([sx, sy], [sx + going, sy]);
  }
  plate(
    c,
    [...side, [x + steps * going, H + 700], [-20, H + 700]],
    mix(COIL.steel, DUSK, 0.5),
    {
      line: 2.6,
      foot: 0.2,
      grain: 0.6,
      brushed: "along",
      storm: DAWN,
    },
  );
  handrail(c);
  stormShade(c, (s) => {
    underfoot(s, 1090, back + 58, 110);
  });
  chair(c, 1090, back + 56, 122, true);
  bloom(c, W * 0.72, y - 60, 900, 260, hex("#ffdca0"), 0.2);
}

/** The stair's far rail: a post on every second tread, a copper hand along. */
function handrail(c: Ctx) {
  const { x, y, going, rise, steps } = STAIR;
  const [over, up] = STAIR.back;
  const tall = 122,
    fall = rise / going;
  // Just inside the treads' back edge, in the middle of a tread.
  const foot = (i: number): Pt => [
    x + (i + 0.5) * going + over * 0.94,
    y + (i + 1) * rise + up * 0.94,
  ];
  for (let i = -1; i < steps; i += 2) {
    const [px, py] = foot(i);
    slab(c, px - 13, py - 7, 26, 8, COIL.steelLit, { line: 1.8, r: 2 });
    slab(c, px - 6, py - tall, 12, tall - 5, COIL.steel, {
      line: 2.2,
      brushed: "upright",
    });
  }
  const [hx, hy] = foot(-1);
  const run = (steps + 1) * going;
  plate(
    c,
    [
      [hx - 16, hy - tall - 14],
      [hx + run, hy - tall - 14 + run * fall],
      [hx + run, hy - tall + 5 + run * fall],
      [hx - 16, hy - tall + 5],
    ],
    COIL.copper,
    { line: 2.4, foot: 0.2 },
  );
}
