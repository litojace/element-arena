/**
 * Old electric lamps that wake, one after another, away from us: each a dry
 * contact, a short buzz, and a hum that climbs to its note and stays. It is the
 * lamp that dies (fear.ts) turned round. The nearest is the lowest; the farther
 * one hangs, the smaller it is, and the more of the room is heard with it.
 */
import {
  envelope,
  filter,
  laidOver,
  randomFrom,
  RATE,
  sound,
  struck,
} from "./dsp";
import type { Makers } from "./foley";
import { slide, sliding } from "./sliding";

/** From the nearest on. */
interface Lamp {
  /** Its hum's note: E, B, E, G, one on top of another, in E minor as the
   *  series' tune is. */
  hums: number;
  /** Its contact's pitch, B, E, G, B: on a phone's speaker it lives at 1 to
   *  4 kHz. */
  clicks: number;
  /** The contact closes a second time, so many seconds later. */
  again: number;
  /** What of its highs comes so far, in Hz; and how much of the walls. */
  highs: number;
  /** Nothing of it is lower than this, in Hz: a low blow is a knock. */
  lows?: number;
  walls: number;
}
const LAMPS: readonly Lamp[] = [
  {
    hums: 164.81,
    clicks: 987.8,
    again: 0.031,
    highs: 9000,
    lows: 300,
    walls: 0.05,
  },
  { hums: 246.94, clicks: 1318.5, again: 0.043, highs: 6800, walls: 0.14 },
  { hums: 329.63, clicks: 1568, again: 0.036, highs: 5400, walls: 0.23 },
  { hums: 392, clicks: 1975.5, again: 0.052, highs: 4600, walls: 0.32 },
];
const lampOf = (nth = 0): Lamp => {
  const lamp = LAMPS[nth];
  if (!lamp) throw new Error(`No lamp ${nth}: there are ${LAMPS.length}`);
  return lamp;
};
/** Without what is lower than `hz`; steep, and all of it if none is given. */
function noLower(all: Float32Array, hz?: number) {
  if (!hz) return all;
  const twice = [0, 1].map(() => filter("high", hz));
  return all.map((v) => twice.reduce((it, one) => one.run(it), v));
}
/** How a contact sounds: metal and glass above its own pitch, a body under it,
 *  and how long it takes to be there (seconds). */
interface Contact {
  metal: number;
  glass: number;
  body: number;
  dies: number;
  comes: number;
  buzz: number;
}
const TINK: Contact = {
    ...{ metal: 0.3, glass: 0.34, body: 0.12 },
    ...{ dies: 0.03, comes: 0.003, buzz: 0.05 },
  },
  CLUNK: Contact = {
    ...{ metal: 0.62, glass: 0.16, body: 0.25 },
    ...{ dies: 0.017, comes: 0.0008, buzz: 0.075 },
  };
/** The buzz as it catches: over as the light is there. */
const BUZZES_S = 0.32,
  WAKES_S = 0.6,
  /** The walls answer after so long, each time weaker. */
  WALLS = [0.047, 0.083, 0.131, 0.19] as const;

function wakes(nth: number | undefined, how: Contact) {
  const { clicks, again, highs, lows, walls } = lampOf(nth),
    random = randomFrom(301 + (nth ?? 0)),
    wire = filter("band", 1.55 * clicks, 1.6),
    air = filter("low", highs),
    closes = (t: number) =>
      struck(t, [
        { hz: 0.42 * clicks, dies: 1.6 * how.dies, loud: how.body },
        { hz: clicks, dies: how.dies, loud: how.metal },
        { hz: 1.63 * clicks, dies: 0.7 * how.dies, loud: 0.6 * how.metal },
        { hz: 2 * clicks, dies: 1.9 * how.dies, loud: how.glass },
      ]) * Math.max(0, Math.min(1, t / how.comes)),
    near = sound(WAKES_S, (t) => {
      // (The mains, a hundred and twenty times a second, in a loose contact.)
      const mains = Math.max(0, Math.sin(2 * Math.PI * 120 * t)) ** 3,
        catches =
          mains * (0.7 + 0.6 * random()) * envelope(t, BUZZES_S, 0.02, 0.24);
      return air.run(
        closes(t) +
          0.42 * closes(t - again) +
          wire.run(catches * (random() * 2 - 1)) * how.buzz * 8,
      );
    }),
    all = near.slice();
  WALLS.forEach((at, i) => laidOver(all, near, at, walls * 0.8 ** i));
  // (What the walls still say as it ends goes out too.)
  return noLower(
    all.map((v, i) => v * envelope(i / RATE, WAKES_S, 1e-6, 0.12)),
    lows,
  );
}

/** Its hum: up to its note as the light comes, and there to the end. (It goes
 *  softly: cut dead, the walls would answer in the silence after it.) */
const CLIMBS_S = 0.4,
  GOES_S = 0.25;
function stays(nth: number | undefined, seconds: number) {
  const { hums, lows } = lampOf(nth),
    pitch = slide(0.5 * hums, hums, CLIMBS_S),
    loud = (n: number, hz: number) => n ** -0.8 / (1 + (hz / 1100) ** 4),
    // (Two windings, never quite together: it breathes.)
    [one, other] = [-0.17, 0.17].map((apart) =>
      sliding((t) => pitch(t) + apart, 8, loud),
    );
  return noLower(
    sound(
      seconds,
      (t) =>
        (one(t) + other(t)) * 0.06 * envelope(t, seconds, CLIMBS_S, GOES_S),
    ),
    lows,
  );
}

export const lampSounds: Makers = {
  "lamp-tinks": (s) => wakes(s.nth, TINK),
  "lamp-clunks": (s) => wakes(s.nth, CLUNK),
  "lamp-stays": (s) => stays(s.nth, s.for ?? 2),
};
