/** Shots 14 to 22: a door, who opens it, a sandwich, and an order. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { clamp, ease, mix, startle, swings } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import type { HeldBox } from "../../ep3/cast/the-box";
import { changed } from "../../ep3/clips/changed";
import { NIGHT } from "../lake/hours";
import { DOOR } from "../lake/map";
import type { LakeProps } from "../props/lake-props";
import { boxStands } from "../shots/box-stands";
import {
  AT_ITS_END,
  atItsEnd,
  BEFORE,
  blockStands,
  DOORWAY,
  SET_DOWN,
  STEPPED_BACK,
  PUSHED_BACK_TO,
} from "../shots/last-door";
import { shotOf, type LakeClip } from "./clip";
import { floating } from "./floats";
import { lineIn, saying } from "./lines";

/** Only fog, and then a door in it. */
const THICK_FOG = {
  ...NIGHT,
  fog: { ...NIGHT.fog, from: 1.5, deep: 1.6, banks: 1 },
};
const A_DOOR: LakeClip = {
  shot: shotOf("14"),
  turns: { from: THICK_FOG, k: (t) => ease(t, 0, 0.7) },
  moves: () => ({ who: [] }),
};

const RINGS = { at: 0.3, lets: 0.55, back: 0.85 } as const,
  OPENS = { from: 0.9, to: 1.5 } as const;
const THE_BELL: LakeClip = {
  shot: shotOf("15"),
  moves(t, { who }) {
    const pulls = ease(t, 0.2, RINGS.at) * (1 - ease(t, 0.38, 0.5)),
      open = ease(t, OPENS.from, OPENS.to),
      lets = t >= RINGS.lets,
      back = ease(t, RINGS.lets, RINGS.back),
      voltkit = who.find(({ id }) => id === "voltkit")!,
      box = voltkit.box as HeldBox;
    return {
      ...{ doorOpen: open, bellPulled: !lets },
      bellSwings: 9 * swings(t, RINGS.at, 21, 2.2),
      who: changed(
        // (Nobody is seen beside a shut door.)
        who.filter(({ id }) => id !== "glacelle" || t >= OPENS.from),
        {
          mossloth: { act: (s) => alive(s, t, 1.1, 0.8) },
          pyranda: {
            act: (s) => alive(s, t, 1.7, 0.7),
          },
          glacelle: { at: floating(DOORWAY, t) },
          voltkit: {
            mouth: "open",
            tail: swaying(TAILS.pleased, t, 9),
            ...(lets ? { behind: [] } : {}),
            box: back >= 1 ? { ...box, paws: BOTH_ON_LID } : box,
            arms: [
              arm("armL", FRONT.lid),
              arm(
                "armR",
                between(
                  { upper: 90 - 7 * pulls, fore: 112 - 12 * pulls },
                  FRONT.lid,
                  back,
                ),
              ),
            ],
            act: (s) => tilts(s, 4 * back),
          },
        },
      ),
    };
  },
};
const BOTH_ON_LID = { armL: [-32, -16], armR: [12, -16] } as const;

/** Between its two halves it looks past whoever lives there. */
const HALVES = { ends: 1.05, asks: 1.72 } as const;
const DELIVERY: LakeClip = {
  shot: shotOf("16"),
  faces: { voltkit: [{ from: 0, mood: "surprised", gaze: "right" }] },
  moves(t, { who }) {
    const looks = ease(t, HALVES.ends + 0.1, HALVES.ends + 0.4),
      puzzled = t >= HALVES.ends + 0.2;
    return {
      who: changed(who, {
        glacelle: {
          at: floating(DOORWAY, t),
          act: (s) => s.shut(blinks(t, [2.45], 0.2)),
        },
        voltkit: {
          mood: puzzled ? "surprised" : undefined,
          mouth: saying(
            lineIn(16, "ep4-voltkit-delivery"),
            t,
            puzzled ? "small" : "open",
          ),
          tail: swaying(puzzled ? TAILS.rests : TAILS.pleased, t, 8),
          act: (s) => {
            tilts(s, 7 * looks);
            s.shut(blinks(t, [HALVES.ends + 0.2, 3.3], 0.18));
            alive(s, t, 2.6, 0.7);
          },
        },
      }),
    };
  },
};
const IT_SANK: LakeClip = {
  shot: shotOf("17"),
  moves: (t, { who }) => ({
    who: changed(who, {
      glacelle: {
        at: floating(DOORWAY, t + 1.2),
        mouth: saying(lineIn(17, "ep4-glacelle-it-sank"), t, "shut"),
        act: (s) => s.shut(blinks(t, [1.42], 0.2)),
      },
    }),
  }),
};

/** Three heads go down; one very careful step off to the left. */
const STEP = { from: 0.55, to: 0.88, turns: 0.92 } as const;
const THEIR_FEET: LakeClip = {
  shot: shotOf("18"),
  faces: {
    mossloth: [{ from: 0, mood: "normal" }],
    pyranda: [{ from: 0, mood: "worried" }],
    voltkit: [{ from: 0, mood: "surprised", gaze: "right" }],
  },
  moves(t, { who }, { hat }) {
    const down = ease(t, 0.12, 0.34),
      looks = t >= 0.2,
      late = ease(t, 0.3, 0.56),
      steps = ease(t, STEP.from, STEP.to),
      groans = startle(t, 0.4);
    const stands = boxStands({ ...SET_DOWN, seen: { view: { above: 3 } } }),
      off = t >= STEP.from,
      [mossloth, pyranda, glacelle, voltkit] = who;
    return {
      ...(off ? stands : {}),
      who: [
        {
          ...mossloth,
          gaze: t >= 0.42 ? "down" : undefined,
          act: (s) => leansBack(s, -9 * late),
        },
        {
          ...{ ...pyranda, gaze: looks ? "down" : undefined },
          mouth: looks ? "eek" : "flat",
          act: (s) => leansBack(s, -9 * down + 4 * groans),
        },
        { ...glacelle, at: floating(DOORWAY, t) },
        {
          ...voltkit,
          ...(looks
            ? {}
            : ({ gaze: "right", mood: "surprised", mouth: "small" } as const)),
          tail: steps > 0 ? TAILS.stiff : voltkit.tail,
          act: (s) => {
            voltkit.act?.(s);
            s.p.head.y -= 2.5 * (1 - down);
          },
          ...(off ? careful(steps, hat) : {}),
          ...(t >= STEP.turns
            ? {
                ...{ facing: "right", before: [hat.right] },
                ...{ mouth: "small", tail: TAILS.counters },
                arms: both({ upper: 74, fore: 100 }, { upper: 62, fore: 96 }),
              }
            : {}),
        },
      ],
    };
  },
};
const OUT_FOR_BALANCE = { upper: 62, fore: 70 } as const;
const careful = (k: number, hat: LakeProps["hat"]): Partial<Actor> => ({
  ...{ box: undefined, before: [hat.front] },
  at: {
    ...{ x: mix(12.98, AT_ITS_END.x, k), y: BEFORE },
    up: 0.07 * (1 - k) + 0.035 * Math.sin(Math.PI * k),
  },
  arms: both(between(FRONT.lid, OUT_FOR_BALANCE, clamp(k * 1.6))),
});

/** Up a hand, held there for a whole complaint, and down on "STOP". */
const STOP = { lifts: 0.4, bumps: 3.62, down: 3.74 } as const;
const MAKE_IT_STOP: LakeClip = {
  shot: shotOf("19a"),
  moves(t, { who }, { hat }) {
    const bumps = ease(t, STOP.bumps, STOP.down),
      up = ease(t, 0, STOP.lifts) * (1 - bumps),
      gives = startle(t, STOP.down),
      // (Its arms get heavy.)
      heavy = 0.5 * Math.sin(t * 5.2) * up;
    return {
      who: [
        {
          ...who[0],
          at: floating(DOORWAY, t),
          act: (s) => {
            leansBack(s, 5 * gives);
            s.shut(blinks(t, [1.3, STOP.down + 0.05], 0.2));
          },
        },
        atItsEnd(hat, 9 * up + heavy, {
          ...{ tail: bumps > 0 ? TAILS.stiff : TAILS.counters },
          mouth: saying(lineIn(19, "ep4-voltkit-stop"), t, "open"),
          arms: both(
            between(
              { upper: 74, fore: 100 },
              { upper: 88, fore: 112 },
              up + heavy / 9,
            ),
            between(
              { upper: 62, fore: 96 },
              { upper: 80, fore: 108 },
              up + heavy / 9,
            ),
          ),
          act: (s) => {
            leansBack(s, 5 + 3 * up - 5 * gives);
            alive(s, t, 2.6, 0.5);
          },
        }),
      ],
    };
  },
};

/** Out of its doorway, round before the box, and back beside it. */
const ROUND = { ends: 1.2, from: DOORWAY, near: SET_DOWN.y + 0.5 } as const;
const ROUND_IT: LakeClip = {
  shot: shotOf("20"),
  faces: { glacelle: [{ from: 0, mood: "normal" }] },
  moves(t, still, { hat }) {
    const [voltkit, glacelle] = still.who,
      goes = ease(t, 0, ROUND.ends),
      half = Math.sin(Math.PI * goes),
      to = glacelle.at,
      onVoltkit = t > 1.75,
      steps = ease(t, 0.15, 0.6),
      back = {
        x: mix(ROUND.from.x, to.x, goes) - 0.62 * half,
        y: mix(ROUND.from.y, to.y, goes) + 0.45 * half,
        up: mix(ROUND.from.up, to.up, goes),
      };
    return {
      who: [
        {
          ...voltkit,
          at: {
            x: mix(AT_ITS_END.x, STEPPED_BACK.x, steps),
            y: mix(AT_ITS_END.y, STEPPED_BACK.y, steps),
            up: 0.025 * Math.sin(Math.PI * steps),
          },
          before: [hat.right],
          act: (s) => {
            leansBack(s, 6 * Math.sin(Math.PI * steps));
            alive(s, t, 2.6, 0.7);
          },
        },
        {
          ...glacelle,
          facing: goes > 0.55 && goes < 0.98 ? "right" : "left",
          gaze: onVoltkit || goes < 0.98 ? undefined : "down",
          at: floating(back, t),
          mouth: saying(lineIn(20, "ep4-glacelle-cant-count"), t, "shut"),
          act: (s) => {
            leansBack(s, -10 * goes);
            s.shut(blinks(t, [1.75], 0.2));
          },
        },
      ],
    };
  },
};

/** Out of the doorway it comes, and back it is put, very carefully. */
const BLOCK = {
  behind: { x: DOOR.x + 0.02, y: DOOR.y - 0.5 },
  shown: { x: 13.88, y: BEFORE + 0.2 },
  kept: PUSHED_BACK_TO,
  ...{ out: 0.5, ting: 1.2, back: 3.55, there: 4.55 },
} as const;
const STILL_PERFECT: LakeClip = {
  shot: shotOf("21"),
  moves(t, still, { iceBlock }) {
    const [glacelle] = still.who,
      out = ease(t, 0, BLOCK.out),
      back = ease(t, BLOCK.back, BLOCK.there),
      ting = startle(t, BLOCK.ting),
      stands = boxStands(SET_DOWN),
      from = back > 0 ? BLOCK.shown : BLOCK.behind,
      to = back > 0 ? BLOCK.kept : BLOCK.shown,
      k = back > 0 ? back : out,
      block = { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k), up: 0 },
      // It brings it, and it goes with it when it is put back.
      at = {
        x: mix(14.05, glacelle.at.x, out) + 0.34 * back,
        y: mix(BEFORE - 0.05, glacelle.at.y, out),
        up: glacelle.at.up,
      };
    return {
      things: [...stands.things, blockStands(iceBlock, block)],
      who: changed(still.who, {
        glacelle: {
          at: floating(at, t),
          mouth: saying(lineIn(21, "ep4-glacelle-sandwich"), t, "shut"),
          act: (s) => {
            leansBack(s, -7 * ting - 6 * Math.sin(Math.PI * back));
            s.shut(blinks(t, [2.1], 0.2));
          },
        },
      }),
    };
  },
};

const FREEZE_IT: LakeClip = {
  shot: shotOf("22"),
  moves(t, { who }) {
    const points = ease(t, 0, 0.16);
    return {
      who: changed(who, {
        voltkit: {
          mouth: saying(lineIn(22, "ep4-voltkit-freeze"), t, "open"),
          tail: TAILS.stiff,
          arms: both(
            between(SIDE.farHangs, { upper: 70, fore: 92 }, points),
            between(SIDE.hangs, { upper: 58, fore: 80 }, points),
          ),
          act: (s) => leansBack(s, 8 * (1 - points) - 4 * startle(t, 0.2)),
        },
      }),
    };
  },
};

export const LAST_DOOR_CLIPS: readonly LakeClip[] = [
  ...[A_DOOR, THE_BELL, DELIVERY, IT_SANK, THEIR_FEET],
  ...[MAKE_IT_STOP, ROUND_IT, STILL_PERFECT, FREEZE_IT],
];
