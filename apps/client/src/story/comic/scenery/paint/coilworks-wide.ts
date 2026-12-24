/**
 * Coilworks from above its tram terminus (chapter 7, panels 1, 5 and 15; the
 * finale's band shot): Sparkside split down the middle by the main street,
 * which is the storm line; the tram on its track; the works floor and its
 * stage; and beyond the last roofs the Conductor Ring on its rise. The town
 * is painted once for each state of its power (coilworks-palette.ts, Power),
 * so one fades over another.
 */
import {
  gasRack,
  spool,
  transformer,
  type Prop,
} from "../../../../world-art/conductor-ring-parts";
import { FRAME } from "../vale-frame";
import {
  blob,
  bloom,
  css,
  fbm,
  ink,
  mix,
  pen,
  rng,
  texture,
  trace,
  type Ctx,
} from "./brush";
import {
  lightPool,
  plate,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { house, streetLamp, type House } from "./coilworks-houses";
import {
  catenaryPole,
  machine,
  onWire,
  ringFromAfar,
  wire,
} from "./coilworks-machines";
import { COIL, powered, type Power } from "./coilworks-palette";
import {
  lightning,
  rainCurtains,
  skyDome,
  starField,
  stormClouds,
  type Weather,
} from "./coilworks-sky";
import { bandStage } from "./coilworks-stage";
import { tram } from "./coilworks-tram";

const { w: W, h: H } = FRAME;
/** From up here the horizon lies high. */
const HY = 356;

/** The caption's line lies above this: only sky behind it (story-captions.spec.ts). */
const CAPTION_FOOT = 135;
/**
 * The Ring: the middle of its deck's near edge, and its deck's width. Its
 * coils' sparks end under the caption, a camera's push included.
 */
export const WIDE_RING = { x: 2130, y: CAPTION_FOOT + 227, w: 470 } as const;
const STAIR_FOOT = { x: WIDE_RING.x, y: 486 } as const;
/** The main street's middle at `t` from the terminus (0) to the stair (1). */
const street = (t: number) => {
  const u = 1 - t;
  return {
    x: u * u * 1850 + 2 * u * t * 1930 + t * t * STAIR_FOOT.x,
    y: u * u * 940 + 2 * u * t * 610 + t * t * STAIR_FOOT.y,
    half: 30 + 150 * u ** 1.6,
  };
};
/** The street's middle and half its width at height `y` of the picture. */
function streetAt(y: number) {
  let best = street(0);
  for (let t = 0; t <= 1; t += 0.01) {
    const s = street(t);
    if (Math.abs(s.y - y) < Math.abs(best.y - y)) best = s;
  }
  return best;
}
const RAIL_Y = 838;
const STAGE = { x: 2560, y: 806, w: 500 } as const;

export function wideFar(c: Ctx, weather: Weather) {
  skyDome(c, HY + 20, weather);
  if (weather === "clear") starField(c, HY);
  stormClouds(c, HY, weather);
  if (weather === "storm") rainCurtains(c, HY * 0.55, HY + 60);
  farLand(c);
  if (weather !== "storm") return;
  lightning(c, 41, [2985, 60], [3120, HY + 6], {
    col: COIL.east,
    core: COIL.eastCore,
    w: 5,
  });
  lightning(c, 52, [610, 40], [500, HY + 6], {
    col: COIL.west,
    core: COIL.westCore,
    w: 5,
  });
}

/** Low hills to the horizon, and the pylons that walk over them. */
function farLand(c: Ctx) {
  for (const [i, [y, amp, k]] of (
    [
      [HY - 4, 34, 0.8],
      [HY + 26, 30, 0.55],
      [HY + 74, 26, 0.3],
    ] as const
  ).entries()) {
    const top = (x: number) =>
      y - fbm(x / 420, 3.7 * i, 31 + i, 3) * amp * 2 + amp;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) c.lineTo(x, top(x));
    c.lineTo(W, H);
    c.closePath();
    c.fillStyle = css(mix(COIL.night, COIL.haze, k));
    c.fill();
    if (i === 1)
      for (let x = 130; x < W; x += 430)
        if (Math.abs(x - WIDE_RING.x) > 420) pylon(c, x, top(x) + 8, 118);
  }
}

function pylon(c: Ctx, x: number, y: number, h: number) {
  c.beginPath();
  for (const d of [-1, 1]) {
    c.moveTo(x + d * h * 0.16, y);
    c.lineTo(x + d * h * 0.03, y - h);
  }
  for (const t of [0.25, 0.5, 0.72]) {
    c.moveTo(x - h * (0.16 - 0.13 * t), y - h * t);
    c.lineTo(x + h * (0.16 - 0.13 * (t + 0.2)), y - h * (t + 0.2));
    c.moveTo(x + h * (0.16 - 0.13 * t), y - h * t);
    c.lineTo(x - h * (0.16 - 0.13 * (t + 0.2)), y - h * (t + 0.2));
  }
  for (const t of [0.74, 0.88]) {
    c.moveTo(x - h * 0.26, y - h * t);
    c.lineTo(x + h * 0.26, y - h * t);
  }
  ink(c, 2.2, 0.75);
  for (const d of [-0.24, 0.24])
    wire(
      c,
      [x + d * h, y - h * 0.86],
      [x + 430 + d * h, y - h * 0.86],
      22,
      0.6,
    );
}

const WALLS = ["slate", "plum", "rust", "teal", "stucco"] as const;
const ROOFS = [
  "vault",
  "gable",
  "flat",
  "gable",
  "vault",
  "flat",
  "gable",
  "spool",
] as const;
/** Rows of houses, from the rise's foot to the tram line. */
const ROWS: readonly { y: number; s: number; far: number }[] = [
  { y: 498, s: 62, far: 0.36 },
  { y: 530, s: 76, far: 0.28 },
  { y: 572, s: 94, far: 0.2 },
  { y: 626, s: 118, far: 0.12 },
  { y: 696, s: 146, far: 0.05 },
  { y: 782, s: 182, far: 0 },
];

function row(i: number): House[] {
  const { y, s, far } = ROWS[i];
  const r = rng(900 + i * 17);
  const mid = streetAt(y);
  const out: House[] = [];
  const add = (x: number, side: House["side"], size: number) => {
    // The works floor keeps its own ground.
    if (i >= 4 && Math.abs(x - STAGE.x) < STAGE.w * 0.54 + size * 0.7) return;
    const k = out.length + i * 3;
    out.push({
      x,
      y: y + (r() - 0.5) * s * 0.08,
      s: size,
      floors: ([1, 2, 2, 1, 3, 2] as const)[(k * 5 + i) % 6],
      roof: ROOFS[(k * 7 + i * 2) % ROOFS.length],
      wall: WALLS[(k * 3 + i) % WALLS.length],
      side,
      seed: 40 + i * 31 + k,
      far,
    });
  };
  for (const [dir, side] of [
    [-1, "west"],
    [1, "east"],
  ] as const) {
    let x = mid.x + dir * (mid.half + s * 0.72);
    while (x > -s && x < W + s) {
      const size = s * (0.86 + r() * 0.3);
      add(x, side, size);
      x += dir * size * (1.16 + (r() < 0.25 ? 0.5 : 0) + r() * 0.12);
    }
  }
  return out;
}

const TRAM_WIRE_SAG = 4;
/** The tram's wire over its track; returns the span the tram stands under. */
function tramWire(
  c: Ctx,
): [readonly [number, number], readonly [number, number]] {
  const fixings = [-40, 940, 1530, 2120, 3010, 3600].map((x) =>
    catenaryPole(c, x, RAIL_Y - 14, 178, 58),
  );
  for (let k = 1; k < fixings.length; k++)
    wire(c, fixings[k - 1], fixings[k], TRAM_WIRE_SAG, 2, COIL.copper);
  return [fixings[1], fixings[2]];
}

export function wideTown(c: Ctx, power: Power) {
  ringFromAfar(c, WIDE_RING.x, WIDE_RING.y, WIDE_RING.w, 0.16);
  ground(c);
  for (let i = 0; i < ROWS.length; i++) {
    const houses = row(i);
    stormShade(c, (s) =>
      houses.forEach((h) => underfoot(s, h.x, h.y, h.s * 1.05)),
    );
    houses.forEach((h) => house(c, h, powered(power, h.side)));
    lampsBeside(c, i, power);
    // Wet air between one row and the next.
    if (i < 4)
      bloom(c, W / 2, ROWS[i].y + 4, W * 0.7, 26, COIL.haze, 0.3 - i * 0.05);
  }
  worksFloor(c, powered(power, "east"));
  yard(c);
  rails(c);
  const lit = power === "both";
  const spans = tramWire(c);
  // Its pole runs on the wire while there's power, and has sprung off without.
  const [wireX, wireY] = onWire(...spans, TRAM_WIRE_SAG, 0.5);
  stormShade(c, (s) => underfoot(s, wireX - 90, RAIL_Y + 4, 330));
  tram(c, {
    x: wireX - 90,
    y: RAIL_Y,
    h: 112,
    lit,
    pole: lit ? [wireX, wireY] : [wireX + 78, wireY + 26],
  });
}

/** The ground the town stands on: cinders and setts, wet, and the street. */
function ground(c: Ctx) {
  const top = (x: number) => 470 + fbm(x / 300, 2, 61, 2) * 16;
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) c.lineTo(x, top(x));
  c.lineTo(W, H);
  c.closePath();
  c.save();
  c.clip();
  const g = c.createLinearGradient(0, 470, 0, H);
  g.addColorStop(0, css(mix(COIL.cinder, COIL.haze, 0.5)));
  g.addColorStop(0.5, css(COIL.cinder));
  g.addColorStop(1, css(mix(COIL.cinder, COIL.night, 0.35)));
  c.fillStyle = g;
  c.fillRect(0, 460, W, H - 460);
  texture(c, 0, 470, W, H - 470, 3, (x, y) => {
    const k = (y - 440) / 460;
    const n = fbm(x / (90 * k + 14), y / (22 * k + 5), 12, 3) - 0.5;
    const to = n > 0 ? COIL.streetLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 150];
  });
  c.restore();
  mainStreet(c);
}

/** The storm line: a wet street, its copper strip charged end to end. */
function mainStreet(c: Ctx) {
  const left: [number, number][] = [],
    right: [number, number][] = [];
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const s = street(t);
    left.push([s.x - s.half, s.y]);
    right.unshift([s.x + s.half, s.y]);
  }
  trace(c, [...left, ...right]);
  c.fillStyle = css(COIL.street);
  c.fill();
  c.save();
  c.clip();
  texture(c, 1500, 470, 900, 440, 2, (x, y) => {
    const n = fbm(x / 60, y / 12, 90, 3) - 0.45;
    const to = n > 0 ? COIL.streetLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 190];
  });
  // Courses of setts across it, closer as they go.
  for (let t = 0; t < 1; t += 0.012 + 0.012 * (1 - t)) {
    const s = street(t);
    c.beginPath();
    c.moveTo(s.x - s.half, s.y);
    c.quadraticCurveTo(s.x, s.y + s.half * 0.05, s.x + s.half, s.y);
    ink(c, 0.6 + 1.6 * (1 - t), 0.4);
  }
  c.restore();
  // Curbs, then the strip between the two halves, blue on one side of it
  // and yellow on the other.
  for (const [d, w, col, a] of [
    [-1, 5, COIL.steel, 1],
    [1, 5, COIL.steel, 1],
    [-0.05, 5, COIL.west, 0.55],
    [0.05, 5, COIL.east, 0.55],
    [0, 3.4, COIL.copperLit, 1],
  ] as const)
    for (let t = 0; t < 1; t += 0.02) {
      const p = street(t),
        q = street(t + 0.021);
      const k = p.half / 180;
      c.beginPath();
      c.moveTo(p.x + d * p.half, p.y);
      c.lineTo(q.x + d * q.half, q.y);
      c.lineCap = "round";
      if (Math.abs(d) === 1) {
        c.lineWidth = pen((w + 3) * k + 1.6);
        c.strokeStyle = css(COIL.night, 0.8);
        c.stroke();
      }
      c.lineWidth = pen(w * k * (d ? 1 : 1) + 0.8);
      c.strokeStyle = css(col, a);
      c.stroke();
    }
  for (let t = 0.02; t < 1; t += 0.07) {
    const s = street(t);
    blob(
      c,
      s.x - s.half * 0.12,
      s.y,
      s.half * 0.5,
      s.half * 0.16,
      COIL.west,
      0.22,
    );
    blob(
      c,
      s.x + s.half * 0.12,
      s.y,
      s.half * 0.5,
      s.half * 0.16,
      COIL.east,
      0.2,
    );
  }
}

function lampsBeside(c: Ctx, i: number, power: Power) {
  const { y, s } = ROWS[i];
  const ly = y + s * 0.16;
  const mid = streetAt(ly);
  for (const [dir, side] of [
    [-1, "west"],
    [1, "east"],
  ] as const) {
    const on = powered(power, side);
    const x = mid.x + dir * (mid.half + s * 0.12);
    if (on)
      lightPool(
        c,
        x - dir * s * 0.16,
        ly + 2,
        s * 0.6,
        side === "west" ? COIL.west : COIL.east,
        0.36,
      );
    streetLamp(c, x, ly, s * 0.92, side, on, dir === -1 ? 1 : -1);
  }
}

function worksFloor(c: Ctx, lit: boolean) {
  const { x, y, w } = STAGE;
  plate(
    c,
    [
      [x - w * 0.62, y - 96],
      [x + w * 0.62, y - 96],
      [x + w * 0.72, y + 14],
      [x - w * 0.72, y + 14],
    ],
    COIL.steel,
    {
      foot: 0.4,
      brushed: "along",
      pattern: (p) => {
        for (let k = -6; k <= 6; k++) {
          p.beginPath();
          p.moveTo(x + (k / 6.5) * w * 0.62, y - 96);
          p.lineTo(x + (k / 6.5) * w * 0.72, y + 14);
          ink(p, 1.5, 0.45);
        }
        for (const t of [0.3, 0.62]) {
          p.beginPath();
          p.moveTo(x - w, y - 96 + 110 * t);
          p.lineTo(x + w, y - 96 + 110 * t);
          ink(p, 1.5, 0.45);
        }
      },
    },
  );
  bandStage(c, x, y - 6, w, lit);
}

/** What the night shift left out along the track: drums, crates, a tank. */
function yard(c: Ctx) {
  const things: [Prop, number, number, number][] = [
    [spool(0, 0, 40, "#b8493f"), 1610, 800, 0.62],
    [spool(0, 0, 40, "#4f86ff"), 1662, 806, 0.5],
    [transformer(0, 0, 150, 3), 2100, 802, 0.5],
    [gasRack(0, 0, 4), 3080, 806, 0.62],
    [spool(0, 0, 40, "#ffc53d"), 3190, 806, 0.62],
    [transformer(0, 0, 150, 7), 340, 802, 0.5],
  ];
  stormShade(c, (s) => {
    for (const [, x, y, k] of things) underfoot(s, x + 40 * k, y, 130 * k);
  });
  for (const [prop, x, y, k] of things) machine(c, prop, x, y, k);
}

/** Two rails across the foot of the town, set in worn sleepers. */
function rails(c: Ctx) {
  slab(c, -10, RAIL_Y - 14, W + 20, 46, mix(COIL.cinder, COIL.night, 0.3), {
    line: 0,
    grain: 0.9,
    foot: 0.3,
    round: 0,
  });
  for (let x = 14; x < W; x += 44)
    plate(
      c,
      [
        [x, RAIL_Y - 9],
        [x + 20, RAIL_Y - 9],
        [x + 22, RAIL_Y + 24],
        [x - 2, RAIL_Y + 24],
      ],
      COIL.wood,
      { line: 1.4, grain: 0.8, brushed: "upright", round: 0.2 },
    );
  for (const [y, h] of [
    [RAIL_Y - 3, 5],
    [RAIL_Y + 15, 7],
  ])
    slab(c, -10, y, W + 20, h, COIL.steelLit, {
      line: 1.8,
      brushed: "along",
      round: 0.5,
      foot: 0.4,
    });
}

/**
 * The end of the tram's overhead wire, what the camera looks past: it comes
 * in from the left, through its bracket, and is made fast to the last pole.
 * No further: the sky over the Ring is Fizz's and Crackle's, and a wire
 * across it ran through their faces.
 */
export function wideWire(c: Ctx) {
  const end = { x: 560, foot: H + 60, h: 900, reach: -250 };
  const at = catenaryPole(c, end.x, end.foot, end.h, end.reach);
  wire(c, at, [end.x - 20, at[1] + 2], 1, 5, COIL.copper);
  wire(c, [-40, CAPTION_FOOT + 9], at, 12, 5, COIL.copper);
}
