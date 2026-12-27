/** By the ember: one eye out of the tail, one ear on the box. */
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, ease, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import type { OverTheLid } from "../../props/over-the-lid";
import { PEEK } from "./peeking";

const FEET = 612;
/** Where its neck is behind the lid: out of sight, only its eyes over the
 *  edge, clear above it, and with its chin down on the wood. */
const NECK = { hidden: 588, eyes: 488, clear: 455, down: 474.5 } as const;
/** When it comes up, looks about, and lays its ear down. */
const UP = {
  ears: 0.15,
  paws: 0.62,
  eyes: 0.9,
  over: 2.6,
  before: 3,
  down: 3.45,
} as const;

/** Up from behind the box, one ear down onto it; and what it does there. */
function overLid(t: number): OverTheLid {
  const over = ease(t, UP.over, UP.before),
    down = ease(t, UP.before, UP.down),
    // "You've had your ear on it": found out, it sinks a little.
    ducks = ease(t, 12.3, 12.55) * (1 - ease(t, 13.9, 14.2)),
    stops = bump(t, 7, 7.7);
  const y =
    mix(
      mix(
        mix(NECK.hidden, 532, ease(t, UP.ears, UP.ears + 0.4)),
        NECK.eyes,
        ease(t, UP.eyes, UP.eyes + 0.35),
      ),
      NECK.clear,
      over,
    ) +
    (NECK.down - NECK.clear) * down +
    4 * ducks +
    1.5 * stops;
  // It leans to the side it looks to.
  const looks =
    -7 * ease(t, 1.3, 1.5) + 14 * ease(t, 2, 2.25) - 7 * ease(t, 2.6, 2.9);
  // Down there its ears are laid together; they spring up as they come out.
  const tucked = 1 - ease(t, 0.38, 0.62);
  const paw = (x: number, at: number) => {
    const rises = ease(t, at, at + 0.22),
      lands = ease(t, at + 0.22, at + 0.36);
    return { x, up: -6 + 28 * rises - 22 * lands, before: t >= at + 0.22 };
  };
  const near = paw(566, UP.paws),
    steps = ease(t, UP.over + 0.1, UP.before);
  return {
    neck: {
      x: 600 + 2 * (1 - tucked) + looks + 20 * over,
      y: y + 0.4 * Math.sin(t * 2.6),
      turn: 0.012 * looks - 0.26 * down + 0.05 * ducks,
      before: t >= UP.before,
    },
    bent: ease(t, UP.before, UP.down + 0.05) - 0.45 * tucked,
    // It twitches at what it hears, and droops when it is caught.
    pricked:
      -0.9 * tucked +
      0.07 * Math.sin(t * 1.7) +
      0.16 * (bump(t, 0.5, 0.75) + bump(t, 5.4, 5.7) + bump(t, 10.4, 10.7)) +
      0.35 * (ease(t, 7, 7.3) * (1 - ease(t, 9, 9.3)) + ducks),
    paws:
      t < UP.paws
        ? []
        : [
            {
              ...near,
              x: near.x + 11 * steps,
              up: near.up + 5 * bump(t, UP.over + 0.1, UP.before),
            },
            paw(645, UP.paws + 0.08),
          ],
    // It comes up last, when the coast is clear.
    tail: { sway: 0.07 * Math.sin(t * 1.9), low: 60 * (1 - ease(t, 0.9, 1.6)) },
  };
}
const placedAt = (t: number): Placed[] => [
  {
    id: "voltkit",
    x: 600,
    y: 578,
    tall: tallAt(578),
    shadow: false,
    overLid: overLid(t),
  },
  {
    id: "mossloth",
    // (Between those two shots nobody's nose is in the picture.)
    x: t >= PEEK.back && t < PEEK.close ? 440 : 405,
    y: FEET,
    tall: tallAt(FEET),
    before: true,
    shadow: true,
  },
  {
    id: "pyranda",
    x: 776,
    y: FEET,
    tall: tallAt(FEET),
    wound: true,
    before: true,
    shadow: true,
  },
];
/** Its face; where it all is, `overLid` says. */
const voltkit = (t: number, speaks: Speaks): Acting => ({
  facing: "down",
  mouth: speaks(t, "voltkit") ?? "shut",
  act(s) {
    s.shut(blinks(t, [5.6, 8.6, 10.6, 15.6]));
  },
});
const pyranda = (t: number, speaks: Speaks): Acting => ({
  facing: "down",
  mouth: "own",
  only: ["earFar", "legL", "legR"],
  act(s) {
    const says = effort(speaks, t, "pyranda");
    s.p.ears.rotation = Math.sin(t * 2.2) * 0.05 + 0.08 * says;
    s.p.head.y = -1 - 1.4 * says;
  },
});
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  act(s) {
    alive(s, t, 1.3, 1.1);
    s.p.head.rotation += 0.05 * bump(t, 9.8, 13);
    s.shut(blinks(t, [2.1, 6, 11.2, 15], 0.42));
  },
});

export const peekingFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ hop: 0, tip: 0, lid: 0 }),
      lampAt: (t) => ({ power: 0, swing: 0.02 * Math.sin(t * 1.5) }),
      emberAt: (t) =>
        1.06 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7),
      peekAt: (t) => ease(t, 0.5, 1.1),
    }),
});
