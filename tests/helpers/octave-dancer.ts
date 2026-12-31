/**
 * A player who does what each of the Octave's notes asks, from what the
 * screen shows (the snapshot) and nothing else: for the room's tests, and
 * for the clips.
 */
import type { Fighter, Input } from "../../packages/shared/src/index";
import { noteSpot } from "../../packages/shared/src/story/octave";
import {
  OCTAVE,
  OCTAVE_BUBBLE_ID,
  OCTAVE_FIZZ_ID,
  fizzSpot,
  lanternSpots,
  octaveEase,
  runePads,
  type OctaveSnapshot,
} from "../../packages/shared/src/story/octave-game";

type At = { x: number; y: number };
const towards = (me: At, to: At, stop = 8) => {
  const dx = to.x - me.x,
    dy = to.y - me.y,
    d = Math.hypot(dx, dy);
  return d <= stop ? { dx: 0, dy: 0 } : { dx: dx / d, dy: dy / d };
};
const from = (at: At, to: At, px: number) => {
  const d = Math.hypot(to.x - at.x, to.y - at.y) || 1;
  return {
    x: at.x + ((to.x - at.x) / d) * px,
    y: at.y + ((to.y - at.y) / d) * px,
  };
};

/** One dancer remembers one thing: the rune it saw. */
export function octaveDancer() {
  let rune = 0;
  return (
    told: OctaveSnapshot,
    me: Fighter,
    players: readonly Fighter[],
    time: number,
  ): Partial<Input> => {
    const spot = noteSpot(told.note);
    const age = time - told.since;
    const doing = told.step === "do";
    const middle = OCTAVE.start;
    switch (told.note) {
      case 1: {
        const bubble = players.find((p) => p.id === OCTAVE_BUBBLE_ID) ?? spot;
        const near = from(bubble, middle, 62);
        return {
          ...towards(me, near),
          aimX: bubble.x,
          aimY: bubble.y,
          basic: doing,
        };
      }
      case 2:
        return towards(me, lanternSpots()[told.pick ?? 1]);
      case 3:
        if (told.step === "see") rune = told.pick ?? rune;
        return towards(me, doing ? runePads()[rune] : spot);
      case 4: {
        const { lumoth } = OCTAVE.light;
        return { ...towards(me, spot), aimX: lumoth.x, aimY: lumoth.y };
      }
      case 6: {
        const fizz = players.find((p) => p.id === OCTAVE_FIZZ_ID) ?? fizzSpot();
        const near = from(fizz, middle, 62);
        const early = octaveEase(told.misses).time * OCTAVE.ribbon.within;
        return {
          ...towards(me, near),
          aimX: fizz.x,
          aimY: fizz.y,
          basic: doing && age >= OCTAVE.ribbon.full - early * 0.6,
        };
      }
      default:
        return towards(me, spot);
    }
  };
}
