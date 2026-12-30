/** Shots 32 to 36: over the dark middle. Black Ice, one graze, and Mossloth
 *  slides until it has the box. */
import { alive, blinks } from "../../../engine/acting";
import { both } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { clamp, ease, mix, startle } from "../../../engine/time";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { changed } from "../../ep3/clips/changed";
import { facing } from "../lake/views";
import { blackIce } from "../props/black-ice";
import { paintFrostBreath } from "../props/frost";
import { glides } from "../props/glide";
import { frostedBox } from "../shots/box-stands";
import { alongItsWay, paintFromAbove } from "../shots/from-above";
import { ABOVE, glacelle } from "../shots/last-door";
import { DARK } from "../shots/the-race";
import { CLAWS_OVER_THE_LID, MIDDLE } from "../shots/stopped-trying";
import {
  paintedShotOf,
  shotOf,
  type AnyClip,
  type LakeClip,
  type PaintedClip,
} from "./clip";
import { floating } from "./floats";
import { lineIn, saying } from "./lines";
import { onWay, runAlong, walkOver } from "./on-its-way";

/** Both slide, one over the other. */
const UNDER_IT: PaintedClip = {
  shot: paintedShotOf("32"),
  paints: (t, on) =>
    paintFromAbove(on, {
      ...alongItsWay(-310 + 270 * t),
      turn: 24 + 62 * (t - 1.1),
    }),
};

const at = (turn: number, above: number = ABOVE) => ({
  view: { turn, above },
});
/** The sheet that Glacelle lays: the same under both shots. */
const SHEET = { x: 22.9, y: DARK.y, wide: 4.5, deep: 1.1 } as const;
const sheet = (laid: number) =>
  blackIce({
    ...{ y: SHEET.y, deep: SHEET.deep * (0.5 + 0.5 * laid) },
    ...{
      x: SHEET.x - (SHEET.wide / 2) * (1 - laid),
      wide: SHEET.wide * laid,
    },
  });
const breath =
  (from: { x: number; y: number; up: number }, out: number): Thing =>
  (lens) => [
    upright(lens, paintFrostBreath([10, 50], Math.max(0.04, out)), {
      ...{ at: from, layer: 6 },
      spared: { share: 1, by: [0.74, 0.88, 1.12] },
    }),
  ];
/** Where each is as Mossloth is grazed, and from there on. */
const GRAZED = { at: 1.4, slides: 0.17, voltkit: 3.7 } as const,
  FLOATS_AT = { x: 21.02, y: DARK.behind } as const;
const mosslothAt = (t: number) => 21.98 + GRAZED.slides * Math.max(0, t - 1.4);
const boxAt = (t: number) => 19.35 + 0.62 * t;
/** It goes up, and lets the box by under it. */
const glacelleUp = (t: number) => 0.16 + 0.34 * ease(t, 1.3, 2.4);
const THE_THIRD: LakeClip = {
  shot: shotOf("33"),
  faces: { voltkit: [{ from: 0, mood: "normal" }] },
  moves(t, { who }) {
    const [floats, stands, comes] = who,
      laid = ease(t, 0.06, 0.6),
      out = ease(t, 0, 0.2) * (1 - ease(t, 0.62, 0.86)),
      x = 21.98 + GRAZED.voltkit * (t - GRAZED.at),
      hit = startle(t, GRAZED.at),
      { things, box } = frostedBox({
        ...{ x: boxAt(t), y: DARK.y, up: 0, seen: at(-46 + 20 * t) },
      }),
      here = floating({ ...FLOATS_AT, up: glacelleUp(t) }, t);
    const voltkit: Actor[] =
      x < 19.2 || x > 24.2
        ? []
        : [
            {
              ...{ ...comes, says: undefined },
              at: { ...comes.at, x },
              mouth: saying(lineIn(33, "ep4-voltkit-got-it-3"), t, "agape"),
              act: (s) =>
                leansBack(s, mix(-16, 10, ease(t, GRAZED.at, GRAZED.at + 0.2))),
            },
          ];
    return {
      box,
      who: [
        ...changed([floats, stands], {
          glacelle: {
            at: here,
            says: t < 0.7 ? "round" : undefined,
            mouth: t < GRAZED.at ? "small" : "agape",
            // (Its still leans over the breath.)
            act: (s) => leansBack(s, 10 * ease(t, 0.6, 0.9)),
          },
          mossloth: {
            at: { ...stands.at, x: mosslothAt(t) },
            act: (s) => leansBack(s, 5 * hit),
          },
        }),
        ...voltkit,
      ],
      things: [
        ...things,
        ...(laid > 0.02 ? [sheet(laid)] : []),
        ...(voltkit.length
          ? [glides({ x: x - 0.1, y: comes.at.y, up: 0 }, "right")]
          : []),
        ...(out > 0.02
          ? [
              breath(
                { x: 21.17, y: DARK.behind + 0.02, up: 0.46 + here.up },
                out,
              ),
            ]
          : []),
      ],
    };
  },
};

/** One turn and a half, the pose never changes; the box comes after it, a
 *  little faster, and pushes it off the smooth ice onto the rough. */
const SLIDES = { bump: 3.25, stops: 3.9, turns: 3.05 } as const,
  FROM = mosslothAt(2.63),
  BUMPED_AT = 25.27;
/** From facing left. */
const ROUND = ["left", "down", "right", "up"] as const;
const slidTo = (t: number) =>
  t < SLIDES.bump
    ? mix(FROM, BUMPED_AT, 1 - (1 - t / SLIDES.bump) ** 1.25)
    : mix(
        BUMPED_AT,
        MIDDLE.x + 0.55,
        1 - (1 - clamp((t - SLIDES.bump) / 0.65)) ** 2,
      );
const pushedBy = (t: number) =>
  t < SLIDES.bump
    ? mix(boxAt(2.63), BUMPED_AT - 0.55, t / SLIDES.bump)
    : slidTo(t) - 0.55;
/** Pyranda runs all the time, and goes backward by a little. */
const SLIPPING = { from: 24.12, to: 23.72, y: -1.9 } as const,
  RUNS_ON = runAlong({ from: 0, to: 12 });
const MUSIC_BOX: LakeClip = {
  shot: shotOf("34"),
  faces: {
    pyranda: [{ from: 0, mood: "worried" }],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  moves(t, { who }) {
    const [, stands, runs] = who,
      x = slidTo(t),
      turned = 540 * (1 - (1 - clamp(t / SLIDES.turns)) ** 1.4),
      faces = ROUND[Math.floor((turned + 45) / 90) % 4],
      sits = ease(t, SLIDES.stops - 0.3, SLIDES.stops + 0.1),
      rests = ease(t, SLIDES.stops, 4.18),
      hit = startle(t, SLIDES.bump),
      pyrandaX = mix(SLIPPING.from, SLIPPING.to, t / 4.2),
      { box, things } = frostedBox({
        ...{ x: pushedBy(t), y: MIDDLE.y, up: 0 },
        seen: at(mix(6.6, 0, ease(t, 0, SLIDES.bump))),
      });
    const mossloth: Actor = {
      ...{ ...stands, facing: faces },
      at: { x, y: mix(DARK.y, MIDDLE.y - 0.14, sits), up: 0 },
      ...(sits > 0
        ? {
            ...{ sits, layer: 160 },
            arms: both(
              between({ upper: 4, fore: 14 }, { upper: -14, fore: 74 }, rests),
              between(
                { upper: 0, fore: 8 },
                { upper: -128, fore: -132 },
                rests,
              ),
            ),
            before: rests > 0.6 ? CLAWS_OVER_THE_LID.before : [],
          }
        : {}),
      act: (s) => {
        s.shut(0.5);
        if (faces === "right") {
          leansBack(s, -8 * hit);
          bows(s, 12 * sits);
        }
      },
    };
    return {
      box,
      lens: facing(mix(22.58, 25.1, ease(t, 0.5, SLIDES.stops)), 4.1, {
        y: DARK.y,
        feet: 1120,
        down: ABOVE,
      }),
      who: [
        glacelle({
          at: floating({ ...FLOATS_AT, up: glacelleUp(2.63 + t) }, 2.63 + t),
          ...{ facing: "right", mouth: t < 0.6 ? "agape" : "small" },
        }),
        mossloth,
        {
          ...runs,
          ...onWay("pyranda", RUNS_ON, 1 + 3.1 * t),
          at: { x: pyrandaX, y: SLIPPING.y, up: 0 },
          ...{ mood: "worried", mouth: "open" },
          pace: { right: 3.1, up: 0 },
        },
      ],
      things: [
        ...[...things, sheet(1)],
        glides({ x: pyrandaX - 0.1, y: SLIPPING.y, up: 0 }, "right", {
          ...{ sparks: false, seed: 9 },
        }),
      ],
    };
  },
};

/** Out of breath, all the way back on foot. */
const RETURNS = { from: 28.75, to: MIDDLE.x + 1.42, there: 0.86 } as const,
  BACK = walkOver({ from: RETURNS.from, to: RETURNS.to, stops: true });
const HOW: LakeClip = {
  shot: shotOf("35"),
  faces: { voltkit: [{ from: 0, mood: "normal" }] },
  moves(t, { who }) {
    const [, voltkit] = who,
      k = clamp(t / RETURNS.there),
      x = mix(RETURNS.from, RETURNS.to, 1 - (1 - k) ** 1.5),
      stands = k >= 1;
    return {
      who: changed(who, {
        mossloth: { act: (s) => alive(s, t, 1.1, 0.7) },
        voltkit: {
          ...(stands ? {} : onWay("voltkit", BACK, x)),
          ...{ facing: "left", arms: voltkit.arms },
          at: { ...voltkit.at, x },
          mouth: saying(lineIn(35, "ep4-voltkit-how"), t, "open"),
          act: (s) => {
            // Out of breath, quicker than anybody breathes at rest.
            alive(s, t, 5.2, 1.5 * (1 - ease(t, 2, 3.6)) + 0.6);
            leansBack(s, 7 * ease(t, 2.15, 2.4) * (1 - ease(t, 3, 3.5)));
            s.shut(blinks(t, [1.5, 3.1], 0.18));
          },
        },
      }),
    };
  },
};

const STOPPED: LakeClip = {
  shot: shotOf("36"),
  moves: (t, { who }) => ({
    who: changed(who, {
      mossloth: {
        mouth: saying(lineIn(36, "ep4-mossloth-stopped"), t, "shut"),
        act: (s) => {
          const looks = ease(t, 0.3, 0.55) * (1 - ease(t, 2.35, 2.6));
          // (Its still has it half asleep already, its head sunk.)
          bows(s, -8 * looks);
          s.shut(mix(0.5 - 0.2 * looks, 1, ease(t, 2.4, 2.62)));
          alive(s, t, 1.1, 0.7);
        },
      },
    }),
  }),
};

export const DARK_MIDDLE_CLIPS: readonly AnyClip[] = [
  ...[UNDER_IT, THE_THIRD, MUSIC_BOX, HOW, STOPPED],
];
