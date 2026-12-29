/** What the bang threw up comes down, and Mossloth's arm goes up: shots 38 to
 *  43. */
import { IN_ITS_ARMS } from "../../cast/pyranda-poses";
import { both, FRONT, posesOf } from "../../../../engine/arm-poses";
import { bump, clamp, ease, jolt, mix } from "../../../../engine/time";
import { bows, tilts } from "../../cast/leaning";
import { FLOUR_DRIFT, MOSSLOTH, PYRANDA_ALONE } from "../../kitchen-map";
import type { Place } from "../../kitchen/lens";
import { drawTurningAir } from "../../kitchen/turning-air";
import { AT_THE_END } from "../../shots/after-slam";
import { bagStays } from "../../shots/bag-stays";
import { CAUGHT, LANDS, putDown, STUCK, TURNS } from "../../shots/still-counts";
import type { Motion } from "../motion";
import { armsThrough } from "../moves";

const STICKS = 0.17;
const sticks: Motion = {
  nears: 0,
  scene({ t }, still, { stuck, spoon }) {
    const [, light] = still.things!,
      left = clamp(1 - t / STICKS);
    return {
      things: [
        t < STICKS
          ? spoon({ ...STUCK, up: STUCK.up - 2.2 * left }, 166 - 900 * left)
          : stuck(STUCK, 166 + 11 * jolt(t, STICKS, 46, 6)),
        light,
      ],
    };
  },
};

const DOWN = { voltkit: 0.32, box: 1.1 } as const;
const comeDown: Motion = {
  who({ t }, still) {
    const falls = clamp(t / DOWN.voltkit) ** 1.6,
      lands = bump(t, DOWN.voltkit - 0.02, DOWN.voltkit + 0.3),
      caught = t >= DOWN.box,
      weighs = bump(t, DOWN.box, DOWN.box + 0.35);
    return {
      voltkit: {
        lifted: 2.1 * (1 - falls),
        arms: armsThrough(
          [
            { at: -1, arms: both(FRONT.up) },
            {
              ...{ at: DOWN.voltkit, over: 0.3 },
              arms: still("voltkit").arms ?? [],
            },
          ],
          t,
        ),
        act: (s) => s.squash(1 + 0.14 * lands, 1 - 0.18 * lands),
      },
      pyranda: {
        ...(caught ? {} : { box: undefined }),
        act: (s) => s.squash(1 + 0.02 * weighs, 1 - 0.03 * weighs),
      },
    };
  },
  scene({ t }, _, ready) {
    const k = clamp(t / DOWN.box);
    return {
      things: [
        ...bagStays(ready),
        ...(k < 1
          ? [
              ready.tumblingBox(
                {
                  x: PYRANDA_ALONE.x,
                  // (Along the picture that is to the left: into its arms.)
                  y: PYRANDA_ALONE.y + mix(-0.55, 0.38, k),
                  up: 0.36 + 3 * (1 - k * k),
                },
                // (Twice round, and in as it is held.)
                {
                  roll: -24 - 720 * (1 - k),
                  // (Its number comes round to us as it drops.)
                  ...{ stands: mix(0, IN_ITS_ARMS.turned - 90, k) },
                  tilt: mix(-35, 0, k),
                },
              ),
            ]
          : []),
      ],
    };
  },
  over(c, t, { poof }, { lens }) {
    poof(c, lens, { ...FLOUR_DRIFT, up: 0.12 }, t - DOWN.voltkit, {
      ...{ wide: 1.3, lasts: 1.3 },
    });
  },
};

/** Half open first; a look at what it holds; then it is asked. */
const opensItsEye: Motion = {
  nears: 0.06,
  who(m) {
    const { t } = m,
      half = ease(t, 0.45, 0.7),
      whole = ease(t, 1, 1.15),
      again = bump(t, 1.75, 1.95),
      proud = ease(t, 0.7, 1.4);
    return {
      pyranda: {
        glows: 1 + 0.5 * proud,
        stares: true,
        act(s) {
          s.shut(clamp(1 - 0.5 * half - 0.5 * whole + again));
          bows(s, -7 * (1 - whole));
        },
      },
    };
  },
};

const STEP = { from: 0, to: 0.75, turns: 0.85 } as const;
const lastStep: Motion = {
  who(m) {
    const { t } = m,
      k = ease(t, STEP.from, STEP.to),
      says = m.says(0),
      nods = bump(t, says - 0.05, says + 0.5) + bump(t, 2, 2.4) * 0.7;
    return {
      mossloth: {
        at: {
          ...AT_THE_END.mossloth,
          x: mix(MOSSLOTH[3].x, MOSSLOTH[4].x, k),
        },
        ...(t < STEP.turns
          ? {
              ...{ anew: true, facing: "down", mouth: "shut" },
              arms: both(posesOf("mossloth").front.hangs),
            }
          : {}),
        act(s) {
          if (t < STEP.turns) {
            const sways = Math.sin((t / STEP.to) * Math.PI * 2);
            tilts(s, 3.5 * sways * (1 - ease(t, STEP.to - 0.15, STEP.to)));
            s.move(0, -1.3 * Math.abs(sways));
          } else {
            bows(s, -10 + 14 * nods);
            s.move(0, -1.2 * bump(t, STEP.turns, STEP.turns + 0.2));
          }
        },
      },
      pyranda: { glows: 1.4 },
    };
  },
};

const FALLS = { from: 0.05, caught: 0.42, arm: 0.72, ends: 1.6 } as const;
/** Down fast, and then hardly at all, for the rest of the shot. */
function spoonCaught(t: number): { at: Place; turn: number } {
  const k = clamp((t - FALLS.from) / (FALLS.caught - FALLS.from)),
    slow = Math.max(0, t - FALLS.caught),
    round = slow / (FALLS.ends - FALLS.caught);
  return {
    at: { ...CAUGHT, up: CAUGHT.up + 0.12 + 2 * (1 - k * k) - 0.09 * slow },
    turn: mix(TURNS.caught, TURNS.on, round) - 260 * (1 - k),
  };
}
const catchesIt: Motion = {
  who({ t }, still) {
    return {
      mossloth: {
        arms: armsThrough(
          [
            { at: -1, arms: both(posesOf("mossloth").front.hangs) },
            {
              ...{ at: FALLS.arm, over: 0.55 },
              arms: still("mossloth").arms ?? [],
            },
          ],
          t,
        ),
      },
    };
  },
  scene({ t }, _, ready) {
    const { at, turn } = spoonCaught(t);
    return { things: [...bagStays(ready), ready.spoon(at, turn)] };
  },
  over(c, t, _, { lens }) {
    const { at, turn } = spoonCaught(t);
    drawTurningAir(c, lens, at, turn, ease(t, 0.1, FALLS.caught));
  },
};

const CLONK = 2.3;
/** On its way down, and round, until it lies. */
function spoonSinks(t: number): { at: Place; turn: number } {
  const lies = ease(t, CLONK - 0.12, CLONK) ** 2,
    k = clamp(t / (CLONK - 0.12)),
    hops = 0.07 * bump(t, CLONK, CLONK + 0.18);
  return {
    at: { ...LANDS, up: mix(mix(1.75, LANDS.up, k), 0.05, lies) + hops },
    turn:
      mix(mix(TURNS.on, TURNS.last, k), TURNS.lies, lies) +
      4 * jolt(t, CLONK, 40, 12),
  };
}
const sinks: Motion = {
  who({ t }) {
    const k = clamp(t / CLONK),
      follows = (late: number) => mix(-5, 1.5, clamp(k - late)),
      jumps = bump(t, CLONK, CLONK + 0.22);
    const looks = (late: number) => ({
      stares: true,
      act(s: Parameters<typeof bows>[0]) {
        s.p.head.y += follows(late);
        s.move(0, -1.6 * jumps);
        // (A flinch, no more: no face is lost.)
        s.shut(0.12 * bump(t, CLONK + 0.02, CLONK + 0.2));
      },
    });
    return {
      ...{ pyranda: looks(0), mossloth: looks(0.09) },
      ...{ voltkit: looks(0.03), cindrake: looks(0.05) },
    };
  },
  scene({ t }, _, ready) {
    const { at, turn } = spoonSinks(t);
    return { things: [...putDown(ready), ready.spoon(at, turn)] };
  },
  over(c, t, _, { lens }) {
    const { at, turn } = spoonSinks(t);
    drawTurningAir(c, lens, at, turn, 1 - ease(t, CLONK - 0.2, CLONK - 0.04));
  },
};

export const STILL_COUNTS_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 38: sticks, 39: comeDown, 40: opensItsEye, 41: lastStep },
  ...{ 42: catchesIt, 43: sinks },
};
