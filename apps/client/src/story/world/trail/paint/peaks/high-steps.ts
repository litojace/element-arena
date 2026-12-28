/**
 * The High Steps' built things: the festival's old ring of flags lying in
 * the road, the flight behind it shut by a fall of old wax, and the broad
 * stair up the Terrace's cliff.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  mix,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  broadStep,
  type BroadStair,
} from "../../../../comic/scenery/paint/broad-steps";
import {
  circleOn,
  onFloor,
  type FloorPlane,
} from "../../../../comic/scenery/paint/floor-plane";
import {
  DUSK,
  PEAKS,
  aired,
  peaksShade,
} from "../../../../comic/scenery/paint/peaks-light";
import { steps, type Flight } from "../../../../comic/scenery/paint/peaks-rock";
import { waxPlug } from "../../../../comic/scenery/paint/peaks-wax";
import {
  roundJoints,
  stoneAt,
  type RoundFloor,
} from "../../../../comic/scenery/paint/round-floor";
import { CLIFF_Y, RING_BENCH_Y } from "./slopes";
import { BACK_Y, type Zone } from "./zones";

/** The trail's camera over a round floor whose middle is (x, y). */
export const planeAt = (x: number, y: number): FloorPlane => ({
  cx: x,
  horizon: y - 330,
  eye: 330,
  lens: 1080,
});
const R = 0.21;
/** The ring's flags: rounds of stones about one round stone. */
const FLAGS: RoundFloor = {
  rings: [0, 0.045, 0.095, 0.148, R - 0.026, R],
  stones: [1, 7, 12, 18, 30],
  turn: 0.037,
};
const RIM = FLAGS.stones.length - 1;

/** The old fire ring round its stop, a hand high, black in the middle. */
export function festivalRing(c: Ctx, { x, y }: Zone) {
  const plane = planeAt(x, y);
  const rim = circleOn(plane, 0, 1, R);
  const down = rim.map(([px, py]): [number, number] => [px, py + 6]);
  peaksShade(
    c,
    (g) => {
      trace(
        g,
        down.map(([px, py]) => [px + 6, py + 3]),
      );
      g.fill();
    },
    0.5,
    4,
  );
  trace(c, down);
  c.fillStyle = css(aired(DUSK, PEAKS.stoneShade, -0.2));
  c.fill();
  const xs = rim.map(([px]) => px),
    ys = rim.map(([, py]) => py);
  const box = {
    x: Math.min(...xs),
    y: Math.min(...ys),
    w: Math.max(...xs) - Math.min(...xs),
    h: Math.max(...ys) - Math.min(...ys),
  };
  trace(c, rim);
  grain(c, box, 1.2, (px, py) => {
    const { gx, gz } = onFloor(plane, px, py);
    const laid = stoneAt(FLAGS, gx, gz) ?? { ring: RIM, stone: 0, r: R };
    const id = 40 * laid.ring + laid.stone;
    const n = fbm(gx * 40, gz * 40, 812, 4);
    let k = 0.1 + (hash01(id, 813) - 0.5) * 0.3 + (n - 0.5) * 0.6;
    let col = mix(PEAKS.stone, PEAKS.ashLit, hash01(id, 814) * 0.4);
    if (laid.ring === RIM) col = mix(col, PEAKS.waxShade, 0.24);
    else k -= clamp01(1 - laid.r / 0.12) * (0.3 + n * 0.4);
    return [...aired(DUSK, col, k), 255];
  });
  roundJoints(c, plane, FLAGS);
}

/** Beside the ring: the flight up to the next bench, and the wax over it. */
const flightOf = ({ x }: Zone): Flight => ({
  x: x + 168,
  top: RING_BENCH_Y + 2,
  foot: BACK_Y + 10,
  w0: 74,
  w1: 98,
  n: 8,
  seed: 827,
});
export function shutFlight(c: Ctx, zone: Zone) {
  const flight = flightOf(zone);
  steps(c, flight, DUSK);
  waxPlug(c, flight, DUSK);
}

const STEPS = 9;
/** The Terrace stair: its foot on the ground, its head at the cliff's edge. */
export const stairOf = ({ x }: Zone): BroadStair => {
  const foot = 512;
  // What the painter's steps add up to, each a little less than the last.
  const sum = Array.from({ length: STEPS }, (_, i) => 1 / (1 + i * 0.16));
  const each = (foot - CLIFF_Y) / sum.reduce((a, b) => a + b, 0);
  return {
    x,
    foot,
    n: STEPS,
    rise: each * 0.64,
    tread: each * 0.36,
    half: 82,
    spread: 44,
    worn: 68,
    seed: 881,
  };
};
export function terraceStair(c: Ctx, zone: Zone) {
  const s = stairOf(zone);
  // The cut it lies in, and its shade on the ground to the right.
  peaksShade(
    c,
    (g) => {
      trace(g, [
        [s.x - 118, CLIFF_Y + 6],
        [s.x + 118, CLIFF_Y + 6],
        [s.x + 166, s.foot - 2],
        [s.x + 144, s.foot + 9],
        [s.x - 124, s.foot + 6],
        [s.x - 134, s.foot - 6],
      ]);
      g.fill();
    },
    0.5,
    6,
  );
  for (let i = s.n - 1; i >= 0; i--) broadStep(c, s, i, DUSK);
}
