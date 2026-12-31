/**
 * The trip over the root, numbers only: Voltkit comes at it as fast as he has
 * gone all along, his toe stops dead, and the rest of him goes on. Nobody
 * slows down for what they don't see coming (HANDOVER.md, "Going into it").
 */
import { onCrown } from "../../props/on-crown";
import { clamp, ease, mix } from "../../engine/time";
import { RIG_TALL } from "../../engine/rig-size";
import { tallAt } from "../../places/woods-ground";
import { GAINS, ROAD, RUNS_LEANING, TOSSED } from "./on-the-road";
import { flightFrom, spinFrom } from "./the-flight";
import { CAUGHT_X, ROAD_Y, ROOT_X } from "./the-road";

interface Laid {
  x: number;
  y: number;
  /** Turned about its own middle, in radians. */
  turn: number;
}
/** To and fro beside the camera, less and less as he comes to his turn. */
const SWAYS_LESS = 0.8;
/** Where Voltkit's feet are as he glides, in the shot of the two of them. */
export const glidesTo = (t: number) =>
  CAUGHT_X -
  GAINS -
  ROAD.speed * Math.max(0, ROAD.trip - t) +
  GAINS * clamp((t - ROAD.turns) / (ROAD.trip - ROAD.turns)) ** 2 +
  5 * Math.sin(t * 1.6) * (1 - ease(t, ROAD.turns - SWAYS_LESS, ROAD.turns));

/** How far ahead of its middle his foot comes down as he runs, in rig units. */
export const RUNS_REACH = 8.6;
/** From the toe on he goes over it: at the speed he had, and then his weight
 *  takes him too. In radians a second, and a second again. */
const GOES_OVER = { on: 2.2, falls: 6 } as const;
export const tips = (t: number) => {
  const since = clamp(t - ROAD.trip, 0, ROAD.flies - ROAD.trip);
  return (GOES_OVER.on + GOES_OVER.falls * since) * since;
};
/** So `tall`, and turned about that toe, `ahead` of its middle: where that has
 *  one that stood at the root. */
function aboutTheToe(turn: number, tall: number, ahead: number): Laid {
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  return {
    x: CAUGHT_X + ahead * (1 - cos) + (sin * tall) / 2,
    y: ROAD_Y - ahead * sin + ((1 - cos) * tall) / 2,
    turn,
  };
}

/** Where it sits down after its somersault, and how long that takes. */
const SEAT_X = ROOT_X + 118;
const TUMBLES_S = 0.66;
export const tumble = (t: number) => clamp((t - ROAD.flies) / TUMBLES_S);
/** It hits the road on its seat. */
export const HITS = ROAD.flies + TUMBLES_S;
/** It is turning already as it leaves the ground, and still as it lands. */
const turned = (k: number) => k * (0.4 + k * (1.6 - k));
/** Voltkit from the toe on: over it, off his feet, round, and down. */
export function goesOver(t: number, tall: number, ahead: number): Laid {
  const falls = tumble(t),
    leaves = aboutTheToe(tips(t), tall, ahead);
  return {
    x: mix(leaves.x, SEAT_X, falls * (1.4 - 0.4 * falls)),
    y: mix(leaves.y, ROAD_Y, falls) - 62 * Math.sin(Math.PI * falls),
    turn: mix(leaves.turn, Math.PI * 2, turned(falls)),
  };
}

/** The box slides forward on his head until that throws it, in the place's
 *  units a second. */
const SLIDES = 150;
/** The head that stops dead gives it its speed in so long. */
const KICKS_S = 2 / 30;
/** Out of the picture by then. */
const GONE_S = 1;
/** And its shade on the road fades in and out over so long. */
const SHADE_S = { comes: 0.16, goes: 0.4 } as const;
/** On his head from the toe on: its foot, tipped about it with the rest of
 *  him. */
function onHisHead(t: number) {
  const tall = tallAt(ROAD_Y),
    over = aboutTheToe(tips(t), tall, (RUNS_REACH * tall) / RIG_TALL),
    // (Its crown, turned about its middle.)
    crown = onCrown({ x: 0, y: tall / 2, tall }, RUNS_LEANING),
    [sin, cos] = [Math.sin(over.turn), Math.cos(over.turn)];
  return {
    x: over.x + crown.x * cos - crown.y * sin + SLIDES * (t - ROAD.trip),
    y: over.y - tall / 2 + crown.x * sin + crown.y * cos,
    turn: over.turn,
  };
}
/** How the box is tipped on a head that runs. */
const TIPPED = 0.1;
const LEAVES = onHisHead(TOSSED),
  LEANS = TIPPED + LEAVES.turn;
/** Its flight from there, up and back where they came from; and its turn, a
 *  second. */
export const THE_FLIGHT = flightFrom(LEAVES),
  SPINS = spinFrom(LEANS);
/** How much of its shade shows: none on that head, and none once it is gone. */
export const shadeInFlight = (t: number) =>
  ease(t, TOSSED, TOSSED + SHADE_S.comes) *
  (1 - ease(t, TOSSED + GONE_S - SHADE_S.goes, TOSSED + GONE_S));
/** The box from the toe on: its foot, tipped about it by `tip`, and turned
 *  about its middle. */
export function boxGoes(t: number) {
  const since = t - TOSSED;
  if (since > GONE_S) return undefined;
  const { turn, x, y } = onHisHead(t);
  if (since <= 0) return { x, y, tip: TIPPED + turn, turn: 0 };
  // (It is pushed off that head, not cut off it.)
  const off = clamp(since / KICKS_S),
    flies = THE_FLIGHT.at(since);
  return {
    ...{ x: mix(x, flies.x, off), y: mix(y, flies.y, off) },
    ...{ tip: LEANS, turn: SPINS * since },
  };
}
