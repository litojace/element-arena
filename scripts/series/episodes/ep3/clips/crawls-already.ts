/** The other shot 4 (plan/climb.ts): back from the tower, Pyranda is out on the
 *  roof already, in the middle of a pull; one more slips, and it lies down for
 *  good. */
import type { TailPose } from "../../../engine/tail-chain";
import { bump, ease, mix } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";
import { CRAWLS_ON } from "../plan/moments";
import { cord } from "../props/cord";
import { BAG, FORTY_FLOORS } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { comeBy, crawling } from "./crawl";
import { makesRoom } from "./makes-room";

const { pulls: PULLS, givesWay: GIVES_WAY, bagLate, seconds } = CRAWLS_ON;
const COMES = PULLS.reduce((all, { brings }) => all + brings, 0);
/** From the bag's neck, from the middle of its foot, to the coat's back, from
 *  where its owner is; in heights. */
const CORD = {
  bag: { x: 0.06, up: 0.19 },
  coat: { x: -0.3, up: 0.2 },
} as const;
/** Its tail drags behind it, and sinks last. */
const DRAGS = [-104, -104, -84, -64, -40],
  SUNK = [-92, -88, -84, -78, -62],
  SINKS = [GIVES_WAY[1] - 0.06, GIVES_WAY[1] + 0.3] as const,
  FIRE = { works: 0.8, lies: 0.42 } as const;
const tailAt = (t: number): TailPose => ({
  bends: DRAGS.map((it, i) => mix(it, SUNK[i], ease(t, ...SINKS))),
  fire: mix(FIRE.works, FIRE.lies, ease(t, ...GIVES_WAY)),
});
function crawler(pyranda: Actor, t: number): Actor {
  const lies = ease(t, ...GIVES_WAY),
    { up, ...crawls } = crawling(t, PULLS, lies),
    breath = mix(Math.sin(t * 8), Math.sin((t - GIVES_WAY[1]) * 3.4), lies);
  return {
    ...{ ...pyranda, says: undefined },
    at: { ...pyranda.at, x: pyranda.at.x - COMES + comeBy(t, PULLS), up },
    mouth: "small",
    ...crawls,
    tail: tailAt(t),
    // Long along the floor, for a body so short.
    act: (s) => s.squash(0.94 - 0.02 * breath, 1.3 + 0.02 * breath),
  };
}

/** Voltkit has made room for it meanwhile; it smiles less as it lies. */
const WAITED = 0.9,
  SORRY_AT = GIVES_WAY[1] + 0.05;
export const CRAWLS_ALREADY: Clip = {
  shot: shotOf(FORTY_FLOORS, 4),
  seconds,
  faces: {
    voltkit: [
      { from: 0, mood: "happy" },
      { from: SORRY_AT, mood: "worried", plain: true, dims: 0.2 },
    ],
  },
  moves: (t, { who: [pyranda, voltkit] }, { bagOnFloor }) => {
    const late = t - bagLate,
      bag = { ...BAG, x: BAG.x - COMES + comeBy(late, PULLS) },
      its = crawler(pyranda, t);
    return {
      things: [
        cord(
          { ...bag, x: bag.x + CORD.bag.x, up: CORD.bag.up },
          { x: its.at.x + CORD.coat.x, y: bag.y, up: CORD.coat.up },
        ),
        // (It tips back at a pull, and comes down flat.)
        bagOnFloor(bag, 5 * bump(late, PULLS[0].at, PULLS[0].at + 0.6)),
      ],
      who: [its, makesRoom(voltkit, t + WAITED, SORRY_AT + WAITED)],
    };
  },
};
