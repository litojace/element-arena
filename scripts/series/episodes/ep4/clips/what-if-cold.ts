/** Shots 23 to 27: frost on the box, somebody between, and away it goes. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, startle } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { changed } from "../../ep3/clips/changed";
import { boxStands, frostedBox, frostOn } from "../shots/box-stands";
import {
  ABOVE,
  blockInDoorway,
  PYRANDA,
  SET_DOWN,
} from "../shots/last-door";
import {
  BAG_LEFT,
  BY_THE_BAG,
  FALLS,
  FLAT,
  frostBreath,
} from "../shots/what-if-cold";
import { HUGS_BAG } from "../shots/walking";
import { HEAD_PARTS, raisedHead } from "../../ep3/props/raised-head";
import { shotOf, type LakeClip } from "./clip";
import { floating } from "./floats";
import { lineIn, saying } from "./lines";
import { onWay, runAlong } from "./on-its-way";

/** Corner, plank, plank; the 7 stays free. */
const FROST = { from: 0.25, to: 1.6, grown: 0.62, later: 0.72 } as const;
const FROST_CLIMBS: LakeClip = {
  shot: shotOf("23"),
  moves(t, _, { iceBlock }) {
    const climbs = FROST.grown * ease(t, FROST.from, FROST.to),
      out = ease(t, 0, 0.5) * (1 - ease(t, 1.05, 1.6)),
      stands = boxStands(SET_DOWN);
    return {
      who: [],
      things: [
        ...stands.things,
        blockInDoorway(iceBlock),
        ...(climbs > 0.01 ? [frostOn(SET_DOWN, climbs)] : []),
        ...(out > 0.02
          ? [frostBreath({ x: 14.02, y: SET_DOWN.y, up: 0.62 }, [-56, 30], out)]
          : []),
      ],
    };
  },
};

/** It shivers for the box, puts its bag down, and is gone. */
const GOES = { bag: 0.45, decides: 0.7, runs: 0.76, leaps: 1.02 } as const,
  LEAPS_OFF = runAlong({ from: PYRANDA.x, to: PYRANDA.x + 3 });
const FOR_THE_BOX: LakeClip = {
  shot: shotOf("24"),
  faces: { pyranda: [{ from: 0, mood: "determined" }] },
  moves(t, { who, things = [] }, { bag }) {
    const shivers = Math.sin(t * 46) * bump(t, 0.12, 0.42),
      bends = ease(t, 0.26, GOES.bag) * (1 - ease(t, GOES.bag + 0.05, 0.68)),
      down = t >= GOES.bag,
      runs = Math.max(0, t - GOES.runs),
      x = PYRANDA.x + 6.2 * runs ** 1.35,
      [voltkit, pyranda] = who;
    const holds: Partial<Actor> = { arms: HUGS_BAG, hugs: bag.walking },
      off: Partial<Actor> =
        runs > 0
          ? {
              ...onWay("pyranda", LEAPS_OFF, x),
              at: {
                ...{ ...PYRANDA, x },
                up: 0.45 * ease(t, GOES.leaps, GOES.leaps + 0.2),
              },
              arms: both({ upper: 84, fore: 100 }, { upper: 70, fore: 96 }),
              tail: TAILS.streams,
            }
          : {};
    return {
      things: down ? things : [],
      who: [
        voltkit,
        {
          ...{ ...pyranda, ...(down ? {} : holds), ...off },
          mood: t >= GOES.decides ? "determined" : "worried",
          act: (s) => {
            leansBack(
              s,
              -3 - 24 * bends - 12 * clamp(runs * 8) + 1.4 * shivers,
            );
          },
        },
      ],
    };
  },
};

/** Over the lid it comes, face first, turns to the box as it lands, and stands
 *  between them before it has thought. */
const LANDS = { at: 0.2, half: 0.24, turned: 0.36, thinks: 2.62 } as const;
/** Which way it is on its way there. (A figure turns by way of its front.) */
const comesOver = (t: number, x: number): Partial<Actor> =>
  t < LANDS.at
    ? {
        ...onWay("pyranda", LEAPS_OFF, x),
        arms: both({ upper: 84, fore: 100 }, { upper: 70, fore: 96 }),
        tail: { ...TAILS.streams, edge: 0 },
      }
    : t < LANDS.half
      ? { facing: "right", tail: TAILS.stiff }
      : t < LANDS.turned
        ? { facing: "down", tail: undefined, arms: both(FRONT.hangs) }
        : {};
const BETWEEN_THEM: LakeClip = {
  shot: shotOf("25"),
  faces: { pyranda: [{ from: 0, mood: "determined" }] },
  moves(t, { who }, { iceBlock }) {
    const [, stands] = who,
      flies = clamp(t / LANDS.at),
      lands = startle(t, LANDS.at),
      thinks = t >= LANDS.thinks,
      stood = boxStands(SET_DOWN),
      at =
        flies < 1
          ? {
              x: mix(13.02, stands.at.x, flies),
              y: stands.at.y,
              up: 0.7 * (1 - flies ** 2),
            }
          : stands.at;
    return {
      things: [
        ...stood.things,
        blockInDoorway(iceBlock),
        frostOn(SET_DOWN, mix(FROST.grown, FROST.later, clamp(t / 3))),
      ],
      who: changed(who, {
        voltkit: {
          mouth: t > 0.2 ? "agape" : "small",
          act: (s) => {
            leansBack(s, 7 * startle(t, 0.12));
            alive(s, t, 2.4, 0.6);
          },
        },
        glacelle: {
          at: floating({ ...who[2].at, x: who[2].at.x }, t),
          act: (s) => {
            leansBack(s, 9 * startle(t, 0.16));
            s.shut(blinks(t, [1.9], 0.2));
          },
        },
        pyranda: {
          at,
          mood: thinks || t < 0.05 ? "surprised" : "determined",
          mouth: saying(
            lineIn(25, "ep4-pyranda-cold"),
            t,
            thinks ? "small" : "open",
          ),
          tail: TAILS.stiff,
          ...comesOver(t, at.x),
          act: (s) => {
            if (t < LANDS.half || t >= LANDS.turned)
              leansBack(s, -14 * (1 - flies) - 7 * lands);
            else tilts(s, -5);
            if (thinks) leansBack(s, 6 * ease(t, LANDS.thinks, 2.85));
            alive(s, t, 2.8, 0.7);
          },
        },
      }),
    };
  },
};

const COLD_IS_NICE: LakeClip = {
  shot: shotOf("26"),
  moves(t, { who }) {
    const [glacelle] = who,
      { at } = glacelle,
      tilt = ease(t, 0.1, 0.36),
      out = ease(t, 0.35, 0.95) * (1 - ease(t, 1.3, 1.95)),
      here = floating(at, t);
    return {
      things:
        out > 0.02
          ? [
              frostBreath(
                { x: at.x - 0.23, y: at.y + 0.05, up: 0.46 + here.up },
                [-26, 7],
                out,
              ),
            ]
          : [],
      who: changed(who, {
        glacelle: {
          at: here,
          mouth: saying(lineIn(26, "ep4-glacelle-cold-is-nice"), t, "shut"),
          act: (s) => {
            // (Its still has it tilted already.)
            leansBack(s, -9 * (1 - tilt));
            s.shut(blinks(t, [0.2, 2], 0.2));
          },
        },
      }),
    };
  },
};

/** It presses, its feet go, and the box is off along the ice, turning. */
const OFF = {
  ...{ presses: 0.1, slips: 0.5, goes: 0.56, fog: 1.12 },
  ...{ halfDown: 0.78, flat: 1.02 },
} as const;
const OFF_IT_GOES: LakeClip = {
  shot: shotOf("27"),
  faces: {
    voltkit: [{ from: 0, mood: "normal" }],
    pyranda: [
      { from: 0, mood: "determined" },
      { from: 0, mood: "worried" },
    ],
  },
  moves(t, { who }, { hat, iceBlock, bagOnIce }) {
    const [voltkit, pyranda, glacelle, mossloth] = who,
      gone = Math.max(0, t - OFF.goes),
      far = 5.2 * gone + 3.4 * gone ** 2,
      inFog = ease(t, OFF.fog - 0.32, OFF.fog),
      seen = { view: { turn: 100 * gone, above: ABOVE } },
      box = frostedBox(
        {
          x: SET_DOWN.x - far,
          y: mix(SET_DOWN.y, BY_THE_BAG, clamp(gone * 6)),
          ...{ up: 0, seen },
        },
        FROST.later * (1 - 0.6 * clamp(gone * 2)),
      );
    // It hops, the box goes by before it, and it looks after that.
    const hops = bump(t, 0.62, 1),
      turned = t >= 0.74;
    return {
      ...{ boxInFog: inFog, box: inFog < 1 ? box.box : undefined },
      things: [
        ...(inFog < 0.5 ? box.things : []),
        blockInDoorway(iceBlock),
        bagOnIce(BAG_LEFT, 3),
      ],
      who: [
        {
          ...voltkit,
          facing: turned ? "left" : "right",
          at: { ...voltkit.at, up: 0.3 * hops },
          mouth: t < OFF.goes ? "small" : "agape",
          before: [turned ? hat.left : hat.right],
          act: (s) => leansBack(s, 5 * startle(t, 0.6)),
        },
        { ...pyranda, ...fallsFlat(t, pyranda) },
        {
          ...glacelle,
          at: floating(glacelle.at, t),
          act: (s) => leansBack(s, 7 * startle(t, 0.66)),
        },
        { ...mossloth, act: (s) => (s.shut(1), alive(s, t, 1.1, 0.8)) },
      ],
    };
  },
};
const PRESSES = both({ upper: 70, fore: 92 }, { upper: 82, fore: 96 });
function fallsFlat(t: number, falls: Actor): Partial<Actor> {
  const presses = ease(t, OFF.presses, 0.3),
    half = ease(t, OFF.slips, OFF.halfDown),
    down = ease(t, OFF.halfDown - 0.06, OFF.flat),
    { x, y } = falls.at;
  if (t < OFF.slips)
    return {
      ...{ tilt: 0, at: { x, y, up: 0 }, arms: PRESSES },
      ...{ mood: "determined", mouth: "strained", tail: TAILS.counters },
      act: (s) => leansBack(s, -8 - 9 * presses),
    };
  const last = 0.05 * startle(t, OFF.flat);
  return {
    tilt: mix(-17, FALLS.tilt, half) + (FLAT.tilt - FALLS.tilt) * down,
    at: {
      x: mix(x, 13.64, down),
      y,
      up: mix(0.02, FLAT.up, down) + last,
    },
    mood: down >= 0.5 ? "worried" : "surprised",
    mouth: down >= 0.5 ? "open" : "agape",
    tail: {
      ...FLAT.tail,
      bends: FLAT.tail.bends.map((it, i) =>
        mix(mix(TAILS.counters.bends[i], FALLS.tail.bends[i], half), it, down),
      ),
    },
    arms: both(
      between({ upper: 84, fore: 104 }, { upper: 96, fore: 128 }, down),
      between({ upper: 96, fore: 112 }, { upper: 60, fore: 100 }, down),
    ),
    ...(down > 0
      ? { without: HEAD_PARTS, before: [raisedHead(FLAT.head * down)] }
      : {}),
  };
}

export const WHAT_IF_COLD_CLIPS: readonly LakeClip[] = [
  ...[FROST_CLIMBS, FOR_THE_BOX, BETWEEN_THEM, COLD_IS_NICE, OFF_IT_GOES],
];
