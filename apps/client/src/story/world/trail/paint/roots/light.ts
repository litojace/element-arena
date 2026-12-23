/**
 * The light in the finale's tunnel and hall, before First Tussle is won and
 * after (light-map.ts): the moon through the roof's cracks and down the old
 * stair, amber that glows by itself, the tunnel's one lamp; then the notes.
 */
import {
  bloom,
  clamp01,
  hex,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { EIGHTH_TONE, NOTE_TONES } from "../../../../octave/note-colours";
import { SHOWN_H, type TrailFrame } from "../trail-frame";
import { CHANNEL, noteTurn, onCourt } from "./court";
import { mossSpots } from "./floor";
import { AMBER } from "./hall";
import { LightMap, type Glow } from "./light-map";
import { MOONBEAMS, MOONLIGHT } from "./moonbeams";
import { GATE, NIGHT_AT } from "./old-stair";
import { COURT, OPENS, hallFoot, stopX } from "./place";
import { edgeAt } from "./rim";
import { TUNNEL_AMBER } from "./tunnel";
import { veinGlows } from "./veins";

type Dark = readonly [number, number, number];
/** What is left to see by: warm earth in the tunnel, blue in the hall. */
const TUNNEL_DARK: Dark = [0.52, 0.45, 0.5];
const HALL_DARK: Dark = [0.5, 0.58, 0.9];
const WARM: RGB = [255, 178, 84];
const LAMP: RGB = [255, 196, 112];

const darkAt =
  (all: number) =>
  (x: number): Dark => {
    const t = clamp01((x - OPENS + 120) / 260);
    // It closes in past the old gate.
    const end = 1 - clamp01((x - 3780) / 560) * 0.42;
    return TUNNEL_DARK.map(
      (v, i) => (v + (HALL_DARK[i] - v) * t) * end * all,
    ) as unknown as Dark;
  };

/** Every lump of amber's own light on the earth round it. */
const amberGlows = (power: number): Glow[] =>
  [
    ...AMBER.map(([x, up, s]) => ({ x, y: hallFoot(x) - up, s })),
    ...TUNNEL_AMBER.map(([x, y, s]) => ({ x, y, s })),
  ].map(({ x, y, s }) => ({
    x,
    y,
    rx: 34 + s * 3.4,
    ry: 28 + s * 2.8,
    col: WARM,
    power: power * (0.42 + s * 0.02),
  }));

/** The moon on the floor, on the banks it passes, and down the old stair:
 *  only over the top of what lies there while it is `shut`. */
const moonGlows = (power: number, shut: boolean): Glow[] => [
  ...MOONBEAMS.flatMap(({ from, lands, y, across, power: own }) => [
    {
      x: lands,
      y,
      rx: across * 0.95,
      ry: across * 0.36,
      col: MOONLIGHT,
      power: 1.5 * own * power,
    },
    {
      x: (from + lands * 2) / 3,
      y: y * 0.6,
      rx: across * 0.8,
      ry: 210,
      col: MOONLIGHT,
      power: 0.5 * own * power,
    },
  ]),
  {
    x: NIGHT_AT.x,
    y: NIGHT_AT.y + 60,
    rx: 150,
    ry: 190,
    col: MOONLIGHT,
    power: 1.15 * power,
  },
  {
    x: GATE.x,
    y: 480,
    rx: 250,
    ry: 104,
    col: MOONLIGHT,
    power: (shut ? 0.3 : 1.1) * power,
  },
];

/** Moss down here keeps a little light of its own, cool as the moon's. */
const MOSS: RGB = [112, 168, 236];
const mossGlows = (power: number): Glow[] =>
  mossSpots().map(({ x, y }) => ({
    x,
    y,
    rx: 64,
    ry: 26,
    col: MOSS,
    power: 0.3 * power,
  }));

/** The tunnel's lamp (scenes.ts), and a little more under the Spire. */
const lampGlow: Glow = {
  x: stopX(2) - 134,
  y: 520,
  rx: 330,
  ry: 210,
  col: LAMP,
  power: 1.15,
};
const underSpire: Glow = {
  x: stopX(5),
  y: 330,
  rx: 420,
  ry: 330,
  col: [226, 214, 236],
  power: 0.5,
};

/** Dark toward the eye and under the roof: the hall's own frame. */
const FRAMED = [
  [-30, 0.45],
  [70, 0.1],
  [250, 0],
  [650, 0],
  [SHOWN_H, 0.42],
] as const;

export function asleep(c: Ctx, frame: TrailFrame) {
  const map = new LightMap(frame.w, SHOWN_H);
  map.dark(darkAt(1));
  map.shade(FRAMED);
  map.add(
    lampGlow,
    underSpire,
    ...amberGlows(1),
    ...moonGlows(1, true),
    ...mossGlows(1),
  );
  map.light(c, edgeAt);
  amberShine(c, 1);
}

export function awake(c: Ctx, frame: TrailFrame) {
  const map = new LightMap(frame.w, SHOWN_H);
  map.dark(darkAt(1.04));
  map.shade(FRAMED);
  map.add(
    lampGlow,
    { ...underSpire, power: 0.16 },
    ...amberGlows(1),
    ...moonGlows(0.42, false),
  );
  map.add(...mossGlows(0.7), ...veinGlows(), ...courtGlows());
  map.light(c, edgeAt);
  amberShine(c, 1.1);
}

/** The notes on the paved floor, each round its own stone, the eighth in the
 *  middle and over the hall. */
function courtGlows(): Glow[] {
  const green = hex(EIGHTH_TONE);
  return [
    ...NOTE_TONES.map((tone, i) => {
      const [x, y] = onCourt(noteTurn(i), CHANNEL.mid);
      return { x, y, rx: 180, ry: 66, col: hex(tone), power: 1.15 };
    }),
    { x: COURT.x, y: COURT.y - 14, rx: 260, ry: 100, col: green, power: 1.1 },
    { x: COURT.x, y: 440, rx: 460, ry: 280, col: green, power: 0.6 },
    { x: stopX(5), y: 330, rx: 300, ry: 250, col: green, power: 0.5 },
  ];
}

/** What shines in the amber itself, past the light it throws. */
function amberShine(c: Ctx, power: number) {
  c.save();
  c.globalCompositeOperation = "screen";
  for (const { x, y, rx } of amberGlows(1)) {
    bloom(c, x, y, rx * 0.95, rx * 0.8, [226, 120, 34], 0.3 * power);
    bloom(c, x, y - 1, rx * 0.26, rx * 0.2, [255, 206, 120], 0.5 * power);
  }
  c.restore();
}
