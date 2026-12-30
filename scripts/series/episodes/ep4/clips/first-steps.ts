/** Shots 1 to 6: a mitt and eight arms; then the shore, and the first steps on
 *  the ice. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { between, type Bones } from "../../../engine/skeleton";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { clamp, ease, mix, startle } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { changed } from "../../ep3/clips/changed";
import { armsUnder } from "../cast/ink-under-ice";
import { DUSK } from "../lake/hours";
import { looseRope } from "../props/rope-end";
import { ALONE } from "../shots/mirror";
import { BACK_ON_LID, HUGS_BAG, toeOut } from "../shots/walking";
import { shotOf, type LakeClip } from "./clip";
import { lineIn, saying } from "./lines";
import { onWay, walkOver } from "./on-its-way";

/** Its bag stays under the other arm; this mitt goes up, `k` of the way. */
const MITT_UP: Bones = { upper: 78, fore: 122 };
export const mittRaised = (k: number) => [
  arm("armL", between(FRONT.hangs, MITT_UP, k)),
  arm("armR", { upper: 46, fore: 8 }),
];
/** The eight open one after the other, the two at the back last. */
const ORDER = [0.9, 0.55, 0.25, 0, 0.12, 0.4, 0.7, 1] as const;
export const opening = (t: number, from: number, until: number) =>
  ORDER.map((late) => {
    const each = (until - from) * 0.55,
      at = from + late * (until - from - each);
    return ease(t, at, at + each);
  });

const COLD_OPEN: LakeClip = {
  shot: shotOf("01"),
  moves: (t, { who }) => ({
    under: armsUnder(ALONE, opening(t, 1, 2.4)),
    who: changed(who, {
      pyranda: {
        arms: mittRaised(ease(t, 0.3, 0.9)),
        act: (s) => alive(s, t, 1.6, 0.8),
      },
    }),
  }),
};

/** The lamp nearest to the ice comes on last. */
const NOT_ALL_LIT = { ...DUSK, lamps: [1, 1, 0] };
const LAST_LAMP: LakeClip = {
  shot: shotOf("03"),
  turns: { from: NOT_ALL_LIT, k: (t) => ease(t, 0.4, 1.2) },
  moves: (_, { who }) => ({ who }),
};

/** In from the left, a slip, one turn all round with the box, and it stands as
 *  if it was meant. */
const COMES = { from: -1.4, slips: -0.42, stops: 0.62 } as const,
  SLIP = { at: 0.55, spins: 0.72, stands: 1.42, down: 1.8 } as const,
  IN = walkOver({ from: COMES.from, to: COMES.stops }),
  HELD = { x: 50, up: 7 } as const,
  BEFORE_IT = both({ upper: 74, fore: 100 }, { upper: 62, fore: 96 });
const QUARTERS = ["right", "down", "left", "up"] as const;
const EASY = 3.55;
/** Mossloth is far out already, and goes on a little. */
const FAR_OUT = {
  from: { x: 1.7, y: -5.2 },
  to: { x: 2.36, y: -6.6 },
} as const;
const FAR_WAY = walkOver({
  ...{ from: FAR_OUT.from.x, to: FAR_OUT.to.x, stops: true },
});
/** `k` of its way through shots 4 and 5. */
function farOut(k: number): Partial<Actor> {
  const x = mix(FAR_OUT.from.x, FAR_OUT.to.x, k);
  return {
    ...onWay("mossloth", FAR_WAY, x),
    at: { x, y: mix(FAR_OUT.from.y, FAR_OUT.to.y, k), up: 0 },
  };
}
function voltkitArrives(t: number, before: Actor["before"]): Partial<Actor> {
  const slides = ease(t, SLIP.at, SLIP.stands),
    x =
      t < SLIP.at
        ? mix(COMES.from, COMES.slips, t / SLIP.at)
        : mix(COMES.slips, COMES.stops, slides),
    at = { x, y: 0, up: 0 },
    hat = before!.at(-1)!;
  if (t < SLIP.spins) {
    const slips = ease(t, SLIP.at, SLIP.spins);
    return {
      ...{ at, tail: TAILS.counters },
      ...(slips > 0
        ? { legs: toeOut(4 + 15 * slips) }
        : onWay("voltkit", IN, x)),
      arms: BEFORE_IT,
      act: (s) => leansBack(s, 11 * slips),
    };
  }
  const turned = ease(t, SLIP.spins, SLIP.stands) * 360,
    way = (turned * Math.PI) / 180,
    facing = QUARTERS[Math.floor((turned + 45) / 90) % 4],
    fromSide = facing === "left" || facing === "right";
  return {
    ...{ at, facing, tail: TAILS.streams, legs: undefined, mouth: "agape" },
    arms: fromSide ? BEFORE_IT : both({ upper: 62, fore: 100 }),
    box: {
      ...{ x: HELD.x * Math.cos(way), up: HELD.up },
      ...{ tip: 0, before: facing === "down" },
    },
    before: fromSide && facing === "right" ? [hat] : [],
    act: (s) => leansBack(s, fromSide ? 14 : 0),
  };
}
const ARRIVES: LakeClip = {
  shot: shotOf("04a"),
  faces: {
    pyranda: [{ from: 0, mood: "ashamed", gaze: "down" }],
    voltkit: [{ from: 0, mood: "normal" }],
  },
  moves(t, still, props) {
    const [, carries] = still.who,
      [, stands] = shotOf("04").staged(props).who,
      far = changed([still.who[0]], { mossloth: farOut((0.5 * t) / 4.5) });
    const hat = {
      ...{ right: props.hat.right, left: props.hat.left },
      ...{ down: props.hat.front, up: props.hat.front },
    };
    if (t < SLIP.stands) {
      const arrives = voltkitArrives(t, carries.before);
      return {
        who: [
          ...far,
          {
            ...carries,
            says: undefined,
            mouth: "open",
            ...arrives,
            before: [
              ...(t < SLIP.spins ? [looseRope(HELD.x, "trails")] : []),
              hat[(arrives.facing ?? "right") as keyof typeof hat],
            ],
          },
        ],
      };
    }
    // It slides off by itself on "Easy!"; the mitt has it back at once.
    const down = ease(t, SLIP.stands, SLIP.down),
      off =
        11 * (ease(t, EASY, EASY + 0.28) - ease(t, EASY + 0.36, EASY + 0.7)),
      x = HELD.x + off;
    const [rope, mitt, worn] = stands.before!;
    return {
      who: [
        ...far,
        ...comesAfter(t, props.bag.walking),
        {
          ...stands,
          mouth: saying(lineIn(4, "ep4-voltkit-last-door"), t, "agape"),
          tail: swaying(TAILS.pleased, t, 9),
          box: { x, up: HELD.up * (1 - down) },
          arms: [
            arm("armL", FRONT.hangs),
            arm("armR", { upper: 74 + off * 0.7, fore: 128 - off * 2 }),
          ],
          before: [
            off
              ? looseRope(x)
              : down < 1
                ? looseRope(x, "lies", HELD.up * (1 - down))
                : rope,
            mitt,
            worn,
          ],
          act: (s) => {
            alive(s, t, 3, 1);
            tilts(s, 0.25 * off);
          },
        },
      ],
    };
  },
};
/** Pyranda comes after it as far as the snow goes, and no further. */
const ON_SNOW = { from: -1.5, to: -0.42, starts: 2.7, there: 4.3 } as const,
  AFTER = walkOver({ ...ON_SNOW, stops: true });
function comesAfter(t: number, bag: Actor["hugs"]): Actor[] {
  if (t < ON_SNOW.starts) return [];
  const x = mix(
    ON_SNOW.from,
    ON_SNOW.to,
    ease(t, ON_SNOW.starts, ON_SNOW.there),
  );
  return [
    {
      ...{ id: "pyranda", at: { x, y: 0, up: 0 } },
      ...onWay("pyranda", AFTER, x),
      ...{ mood: "ashamed", gaze: "down", mouth: "small" },
      ...{ tail: TAILS.stiff, hugs: bag, arms: HUGS_BAG },
      act: (s) => leansBack(s, -4),
    },
  ];
}

/** The toe goes out, and is back again at the groan. */
const TOE = { down: 0.22, back: 0.5, away: 0.85, turns: 0.42 } as const;
const GROANS: LakeClip = {
  shot: shotOf("05"),
  faces: {
    pyranda: [
      { from: 0, mood: "ashamed" },
      { from: 0, mood: "ashamed", gaze: "right" },
    ],
  },
  moves(t, { who }, props) {
    const [, , waits] = who,
      out = ease(t, 0, TOE.down) * (1 - ease(t, TOE.back, TOE.away)),
      turned = t >= TOE.turns,
      frightened = startle(t, TOE.back - 0.1),
      follows = t > 0.6 && t < 1.7;
    const [, faced] = shotOf("04").staged(props).who;
    return {
      who: [
        ...changed(who.slice(0, 2), {
          mossloth: farOut(0.5 + 0.5 * clamp(t / 2.6)),
          pyranda: {
            ...{ at: { x: ON_SNOW.to, y: 0, up: 0 } },
            legs: toeOut(3.4 + 11.6 * out),
            gaze: follows ? "right" : t < 0.6 ? "down" : undefined,
            mouth: saying(
              lineIn(5, "ep4-pyranda-noise"),
              t,
              "small",
              "ashamed",
            ),
            act: (s) => {
              leansBack(s, 5 - 5 * out + 5 * frightened);
              alive(s, t, 2.4, 0.8);
            },
          },
        }),
        turned
          ? {
              ...waits,
              arms: [arm("armL", SIDE.farHangs), arm("armR", BACK_ON_LID)],
              tail: swaying(TAILS.pleased, t, 9),
              act: (s) => alive(s, t, 3, 1),
            }
          : { ...faced, mouth: "agape", act: (s) => alive(s, t, 3, 1) },
      ],
    };
  },
};

const THINKS = { down: 0.2, up: 0.62 } as const;
const NOPE: LakeClip = {
  shot: shotOf("06"),
  faces: { mossloth: [{ from: 0, mood: "normal", gaze: "down" }] },
  moves(t, { who }) {
    const looksDown = t >= THINKS.down && t < THINKS.up,
      aside = ease(t, THINKS.up - 0.06, THINKS.up + 0.2);
    return {
      who: changed(who, {
        mossloth: {
          gaze: looksDown ? "down" : t < THINKS.down ? undefined : "left",
          mouth: saying(lineIn(6, "ep4-mossloth-nope"), t, "flat"),
          act: (s) => {
            // (Its still has its head over to the left already.)
            tilts(s, 13 * (1 - aside));
            s.p.head.y += 2 * ease(t, THINKS.down, 0.35) * (1 - aside);
            s.shut(blinks(t, [THINKS.up - 0.12, 1.95], 0.2));
            alive(s, t, 1.1, 1);
          },
        },
      }),
    };
  },
};

export const FIRST_STEPS_CLIPS: readonly LakeClip[] = [
  ...[COLD_OPEN, LAST_LAMP, ARRIVES, GROANS, NOPE],
];
