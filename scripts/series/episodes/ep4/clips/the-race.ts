/** Shots 28 to 31: after the box, into the snowbank, over the boat. */
import { alive, blinks } from "../../../engine/acting";
import { both } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { between } from "../../../engine/skeleton";
import { clamp, ease, mix, swings } from "../../../engine/time";
import { leansBack } from "../../ep2/cast/leaning";
import type { Actor, DrawsOn } from "../../ep3/cast/roof-actors";
import { raisedHead, withRaisedHead } from "../../ep3/props/raised-head";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { changed } from "../../ep3/clips/changed";
import { DOOR, SNOWMAN } from "../lake/map";
import { facing } from "../lake/views";
import { glides } from "../props/glide";
import { CARROT_ON } from "../props/race-finds";
import { snowPuff } from "../props/snow-puff";
import { frostedBox } from "../shots/box-stands";
import { ABOVE, BEFORE, blockInDoorway, glacelle } from "../shots/last-door";
import {
  DIVES,
  GRABS,
  HAT_ON_HAT,
  inTheDrift,
  KICKS,
  snowbank,
  UNDERSIDE,
} from "../shots/the-race";
import { RUNS, RUNS_UP, walks } from "../shots/walking";
import { SLIPS } from "../shots/what-if-cold";
import { shotOf, type LakeClip } from "./clip";
import { floating } from "./floats";
import { legsBetween, paddling } from "./legs-between";
import { lineIn, saying } from "./lines";
import { onWay, stepOver } from "./on-its-way";

/** One foot out before the other, as it glides. */
const GLIDES = 0.25;

/** All fours at once, and it gets nowhere. Voltkit is off already. */
const PADDLES = 21,
  OUT_OF_IT = 12.1;
const SCRABBLES: LakeClip = {
  shot: shotOf("28"),
  faces: { voltkit: [{ from: 0, mood: "normal" }] },
  moves(t, { who, things = [] }, { hat }) {
    const [pyranda, , mossloth] = who,
      steps = ease(t, 0.12, 0.75),
      from = mossloth.at.x,
      x = mix(from, from + 0.25, steps),
      swap = 0.5 - 0.5 * Math.cos(t * PADDLES),
      // (Only its tail is left in the picture.)
      off = { x: 12.55 - 8 * t, y: BEFORE - 0.3, up: 0 };
    return {
      lens: facing(14.62, 3.4, { y: BEFORE, feet: 1090, down: ABOVE }),
      things: [
        ...things,
        ...(off.x > OUT_OF_IT
          ? [glides({ ...off, x: off.x + 0.28 }, "left")]
          : []),
      ],
      who: [
        ...(off.x > OUT_OF_IT
          ? [
              {
                ...{ id: "voltkit", facing: "left", at: off },
                ...{ tail: TAILS.streams, mouth: "open", before: [hat.left] },
                ...{ legs: walks("voltkit", GLIDES, "left").legs, arms: GRABS },
                act: (s) => leansBack(s, -14),
              } satisfies Actor,
            ]
          : []),
        ...changed(who, {
          pyranda: {
            legs: paddling(SLIPS, t, PADDLES),
            arms: both(
              between({ upper: 96, fore: 128 }, { upper: 62, fore: 100 }, swap),
              between({ upper: 60, fore: 100 }, { upper: 94, fore: 126 }, swap),
            ),
            at: { ...pyranda.at, x: pyranda.at.x + 0.02 * Math.sin(t * 7) },
          },
          glacelle: { at: floating(who[1].at, t) },
          mossloth: {
            ...(steps > 0 && steps < 1
              ? onWay("mossloth", stepOver({ from, to: from + 0.25 }), x)
              : { legs: undefined }),
            at: { ...mossloth.at, x },
          },
        }),
      ],
    };
  },
};

/** Mitts out it comes, down on its belly for the last bit, and claps: the box
 *  is off between them like soap, and Voltkit goes on into the snow. */
const CLAP = { at: 1.2, dives: 0.72, snow: 1.9 } as const,
  MEETS = { box: 0.4, voltkit: 0.6, y: 0.16 } as const;
const MISSES: LakeClip = {
  shot: shotOf("29"),
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: 0, mood: "surprised" },
    ],
  },
  moves(t, { who }, { hat }) {
    const [dives] = who,
      since = t - CLAP.at,
      clapped = since >= 0,
      down = ease(t, CLAP.dives, CLAP.at - 0.06),
      into = ease(t, CLAP.at + 0.3, CLAP.snow),
      claps = ease(t, 0.95, CLAP.at),
      box = frostedBox({
        x: MEETS.box + since * (clapped ? 1.95 : 0.95),
        ...{ y: 0.1, up: 0 },
        seen: {
          view: { above: ABOVE, turn: 12 + since * (clapped ? 150 : 40) },
        },
      });
    const x = MEETS.voltkit - since * (clapped ? 2.35 : 2.2),
      y = mix(MEETS.y, inTheDrift.y - 0.04, into),
      worn = withRaisedHead(DIVES.head * down, hat.left);
    const voltkit: Actor = {
      ...{ ...dives, says: undefined, at: { x, y, up: -0.2 * down } },
      tilt: DIVES.tilt * down,
      legs: legsBetween(
        walks("voltkit", GLIDES, "left").legs,
        DIVES.legs,
        down,
      ),
      tail: {
        ...DIVES.tail,
        bends: DIVES.tail.bends.map((it, i) =>
          mix(TAILS.streams.bends[i], it, down),
        ),
      },
      arms: both(
        between({ upper: 74, fore: 92 }, { upper: 128, fore: 142 }, claps),
        between({ upper: 88, fore: 104 }, { upper: 96, fore: 112 }, claps),
      ),
      mood: t > 1.5 ? "surprised" : "normal",
      mouth: saying(
        lineIn(29, "ep4-voltkit-got-it-1"),
        t,
        t > 1.4 ? "agape" : "open",
      ),
      before: [raisedHead(DIVES.head * down), worn],
      act: (s) => leansBack(s, -14 * (1 - down)),
    };
    return {
      lens: facing(0.42, 3.5, { feet: 1120, down: ABOVE }),
      ...{ box: box.box, boxInFog: 0 },
      things: [
        ...[snowbank, ...box.things],
        ...(t < CLAP.snow ? [glides({ x: x + 0.29, y, up: 0 }, "left")] : []),
        snowPuff(
          { ...inTheDrift, y: inTheDrift.y + 0.05, up: 0.1 },
          { since: t - CLAP.snow, way: 0.25, strong: 1.15 },
        ),
      ],
      who: t < CLAP.snow + 0.05 ? [voltkit] : [],
    };
  },
};

/** Nothing of who comes up out of the snow shows lower than `up` over the
 *  ground: the bank there is lower than a head is tall. */
const hiddenBySnow =
  (up: number, foot: number): DrawsOn =>
  ({ c, p }) => {
    const line = p.y - (up - foot) * p.tall;
    c.clearRect(0, line, c.canvas.width, c.canvas.height);
  };
/** The hat comes down on the snowman; then Voltkit's head, then all of it. */
const OUT = { hat: 0.1, head: 0.3, seen: 0.44, leaps: 0.94 } as const;
const FINDS_A_CARROT: LakeClip = {
  shot: shotOf("30"),
  faces: { voltkit: [{ from: 0, mood: "normal" }] },
  moves(t, { who }, { hatArt }) {
    const [head] = who,
      falls = clamp(t / OUT.hat),
      rests = swings(t, OUT.hat, 26, 10),
      leaps = Math.max(0, t - OUT.leaps);
    const hatFalls: Thing = (lens) => [
      upright(lens, hatArt, {
        at: {
          ...{ x: SNOWMAN.x + HAT_ON_HAT.x + 0.1 * (1 - falls), y: SNOWMAN.y },
          up: HAT_ON_HAT.up + 0.55 * (1 - falls ** 2) + 0.03 * Math.abs(rests),
        },
        ...{ turn: HAT_ON_HAT.turn + 38 * (1 - falls) + 9 * rests, layer: 2 },
      }),
    ];
    const comes = ease(t, OUT.head, OUT.seen),
      headUp = mix(-0.62, head.at.up, comes);
    const inSnow: Actor[] =
      t < OUT.head
        ? []
        : leaps > 0
          ? [
              {
                ...{ id: "voltkit", facing: "right", tail: TAILS.streams },
                at: {
                  ...{ x: inTheDrift.x + 5.4 * leaps, y: inTheDrift.y },
                  up: -0.12 + 2.5 * leaps - 6.2 * leaps ** 2,
                },
                ...{ legs: RUNS.legs, arms: GRABS, mouth: "open" },
                before: [CARROT_ON.right],
                act: (s) => leansBack(s, -12),
              },
            ]
          : [
              {
                ...head,
                at: { ...head.at, up: headUp },
                before: [...(head.before ?? []), hiddenBySnow(0.04, headUp)],
                act: (s) => {
                  s.shut(blinks(t, [0.5, 0.68], 0.14));
                  leansBack(s, 0);
                },
              },
            ];
    return {
      who: inSnow,
      things: [
        ...[snowbank, hatFalls],
        snowPuff(
          { ...inTheDrift, up: 0.12 },
          { since: t - OUT.head, strong: 0.7 },
        ),
        snowPuff(
          { ...inTheDrift, up: 0.12 },
          { since: t - OUT.leaps, way: 0.8, strong: 0.9 },
        ),
      ],
    };
  },
};

/** Up the boat like a ramp, both of them. In the air its foot has the box for a
 *  moment: that goes on past the door, and Voltkit in by it. */
const KICK = {
    leaps: 0.6,
    touches: 1.1,
    in: 1.6,
    shut: 1.8,
    bell: 2.2,
  } as const,
  ALONG = { fast: 2.3, box: 13.25, voltkit: 12.6 } as const;
/** On our side of the bell and the post: neither hangs before a face. */
const PAST_THE_BELL = -1.2;
/** How high the boat's edge is there. */
const boatAt = (x: number) => 0.5 + 0.26 * (x - 11);
const IN_BY_THE_DOOR: LakeClip = {
  shot: shotOf("31"),
  faces: {
    voltkit: [{ from: 0, mood: "normal" }],
    pyranda: [{ from: 0, mood: "worried" }],
  },
  moves(t, { who }, { iceBlock }) {
    const [kicks] = who,
      since = t - KICK.touches;
    return {
      lens: facing(13.1, 2.9, { y: -2.6, feet: 1180, down: -1.4 }),
      doorOpen:
        (0.45 + 0.45 * ease(t, KICK.in - 0.3, KICK.in - 0.12)) *
        (1 - ease(t, KICK.in + 0.06, KICK.shut)),
      bellSwings: 12 * swings(t, KICK.bell, 21, 2.6),
      box: boxFlies(since),
      who: [
        ...(t < KICK.shut
          ? [{ ...kicks, says: undefined, ...voltkitLeaps(t) }]
          : []),
        ...othersLeave(t),
      ],
      // (In by the door it goes over the block.)
      things: [blockInDoorway(iceBlock)],
    };
  },
};
function boxFlies(since: number) {
  const x = ALONG.box + (since < 0 ? ALONG.fast : 3.4) * since,
    onBoat = boatAt(Math.min(x, 12.95)),
    before = since < 0;
  return {
    x,
    y: before
      ? mix(-3.9, PAST_THE_BELL, ease(since, -0.55, -0.12))
      : PAST_THE_BELL + 2.6 * since,
    up: before
      ? onBoat + 0.18 * clamp(1 + since / 0.4) ** 2
      : Math.max(0, 1.19 + 1.1 * since - 5.4 * since ** 2),
    tilt: before ? mix(-14, -10, clamp(1 + since / 0.4)) : -10 + 130 * since,
    seen: {
      view: {
        turn: 16,
        above: mix(-6, -84, before ? ease(since, -0.34, 0) : 1),
      },
    },
    spared: UNDERSIDE,
  };
}
function voltkitLeaps(t: number): Partial<Actor> {
  const flies = t - KICK.leaps,
    kicks = ease(t, 0.78, 1.04),
    goesIn = ease(t, KICK.in - 0.18, KICK.in),
    x =
      t < KICK.touches
        ? ALONG.voltkit + ALONG.fast * (t - KICK.touches)
        : mix(ALONG.voltkit, DOOR.x, (t - KICK.touches) / 0.36);
  return {
    at: {
      x: Math.min(x, DOOR.x),
      y:
        t < KICK.touches
          ? mix(-3.9, PAST_THE_BELL, ease(t, KICK.leaps, KICK.touches))
          : mix(PAST_THE_BELL, DOOR.y - 0.36, goesIn),
      up:
        flies < 0
          ? boatAt(x)
          : Math.max(0.05, 0.63 + 1 * flies - 1.12 * flies ** 2),
    },
    tilt: -24 * kicks * (1 - 0.7 * goesIn),
    legs: legsBetween(walks("voltkit", GLIDES).legs, KICKS, kicks),
    tail: {
      edge: 0,
      bends: [6, 8, 0, 8, 40],
    },
    arms: both(
      between({ upper: 74, fore: 92 }, { upper: 60, fore: 96 }, kicks),
      between({ upper: 88, fore: 104 }, { upper: -50, fore: -20 }, kicks),
    ),
    mouth: saying(lineIn(31, "ep4-voltkit-got-it-2"), t, "open"),
    act: (s) => leansBack(s, -12 * (1 - kicks)),
  };
}
/** They have given up on the door and are after the box too. */
function othersLeave(t: number): Actor[] {
  if (t > 0.34) return [];
  return [
    {
      ...{ id: "pyranda", facing: "right", tail: TAILS.streams },
      at: { x: 14.62 + 4.6 * t, y: -0.7, up: RUNS_UP },
      ...{ ...RUNS, mood: "worried", mouth: "open" },
      arms: both({ upper: 40, fore: 96 }, { upper: -40, fore: 30 }),
      act: (s) => leansBack(s, -12),
    },
    glacelle({
      ...{ facing: "right", mouth: "small" },
      at: { x: 14.86 + 3.4 * t, y: -1.2, up: 0.24 },
      act: (s) => (leansBack(s, -10), alive(s, t, 2, 0.5)),
    }),
  ];
}

export const RACE_CLIPS: readonly LakeClip[] = [
  ...[SCRABBLES, MISSES, FINDS_A_CARROT, IN_BY_THE_DOOR],
];
