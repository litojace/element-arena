/**
 * The Conductor Ring's south side at dawn (chapter 7, panel 17): the long
 * road out to the hills, and the stair that goes down to it.
 */
import { FRAME, HORIZON, ROAD_TOP } from "../vale-frame";
import { bloom, css, hex, ink, mix, type Ctx } from "./brush";
import { plate, slab, stormShade, underfoot } from "./coilworks-form";
import { copperBarrier, hazardBand } from "./coilworks-machines";
import { COIL, type StormLight } from "./coilworks-palette";
import { cloudBank, type CloudLight } from "./cloud-sea";
import { skyDome } from "./coilworks-sky";
import { chair } from "./coilworks-stage";
import { southLand } from "./conductor-ring-land";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Dawn's light on the steel: warm from the east, little from the west. */
const DAWN: StormLight = { west: 0.25, east: 0.8 };
/** What the sun is not on yet: the steel in its own shade. */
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

/**
 * Day comes up the sky behind the words at the panel's top: ink reads on it
 * (tests/visual/story-captions.spec.ts), and the night is over.
 */
function firstLight(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY);
  g.addColorStop(0, css(hex("#cdbfe6"), 0.78));
  g.addColorStop(0.45, css(hex("#f0cbd4"), 0.72));
  g.addColorStop(0.8, css(hex("#ffd9b8"), 0.35));
  g.addColorStop(1, css(hex("#ffd9b8"), 0));
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY);
}

/** Dawn to the south: the long road they all came by, out to the hills. */
export function south(c: Ctx) {
  skyDome(c, HY, "dawn");
  firstLight(c);
  dawnBanks(c);
  southLand(c);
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

/** How much nearer the eye stands in a close panel on the deck. */
const NEARER = 2.3;

/**
 * The deck from close by, out of focus: brought nearer about the eye line, so
 * its floor runs past the frame's foot, under someone shown from the chest up.
 */
export function deckClose(c: Ctx) {
  const deck = document.createElement("canvas");
  deck.width = W;
  deck.height = H;
  stair(deck.getContext("2d")!);
  c.save();
  c.filter = `blur(${9 * c.getTransform().a}px)`;
  c.translate(W / 2, HY);
  c.scale(NEARER, NEARER);
  c.drawImage(deck, -W / 2, -HY);
  c.restore();
}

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
