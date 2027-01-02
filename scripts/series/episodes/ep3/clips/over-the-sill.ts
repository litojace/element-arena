/** Pyranda on the sill of the stairs' door, as Blender has it (pose/
 *  over_the_sill.py, keys 7 to 10): head and paw come up in one heave, already
 *  turned (end of 3b); it lies across the sill, its hind half lower behind it,
 *  and crawls out from there, to the right and toward us (shot 4). */
import type { TailPose } from "../../../engine/tail-chain";
import { bump, clamp, ease, mix } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";
import { FLOOR_UNDER } from "../cast/figure-sheet";
import { RIG_TALL } from "../../../engine/studio";
import { COMES_UP, GIVES_WAY, PULLS } from "../plan/moments";
import { behindSill } from "../props/behind-sill";
import { STAIRS_DOOR } from "../roof-map";
import { FIRST } from "../shots/forty-floors";
import { MIDDLE_OF_THE_BLACK, THE_DOOR } from "../shots/up-the-last-steps";
import { comeBy, crawling } from "./crawl";

/** Across the sill, and where it lies down. */
const FROM = { x: MIDDLE_OF_THE_BLACK, y: -2.22 } as const,
  TO = FIRST.pyranda;
const COMES = PULLS.reduce((all, { brings }) => all + brings, 0);
/** Its tail is limp: it hangs down the steps, slides over the sill after it, and
 *  sinks. (Its headings turn with a body laid over: less than 0 is down to the
 *  floor.) */
export const DRAGS = [-104, -104, -84, -64, -40];
const SUNK = [-92, -88, -84, -78, -62],
  SINKS = [GIVES_WAY[1], GIVES_WAY[1] + 0.5] as const;
/** The way it goes in the picture, from root to tip: down the steps; and flung
 *  up, whole, within the doorway. */
const HANGS = [-76, -86, -90, -86, -82],
  FLUNG = [112, 104, 94, 82, 64],
  /** So far down the steps, in rig units. */
  TAIL_HANGS = 90;
/** The second pull jerks it up over the sill, behind the door's frame yet; once
 *  all of it is up it flops down before the wall. */
const FLIES_UP = [PULLS[1].at + 0.02, PULLS[1].at + 0.3] as const,
  FLOPS = [PULLS[1].at + 0.3, PULLS[1].at + 0.6] as const;
const TIRED_FIRE = { works: 0.8, lies: 0.42 } as const;
const tailAt = (t: number, tilt: number): TailPose => {
  const up = ease(t, ...FLIES_UP),
    down = clamp((t - FLOPS[0]) / (FLOPS[1] - FLOPS[0])) ** 2;
  return {
    bends: DRAGS.map((it, i) =>
      mix(
        mix(mix(HANGS[i], FLUNG[i], up) - tilt, it, down),
        SUNK[i],
        ease(t, ...SINKS),
      ),
    ),
    // (Its flame is down there too, until its tip is over.)
    fire:
      mix(TIRED_FIRE.works, TIRED_FIRE.lies, ease(t, ...GIVES_WAY)) *
      ease(up, 0.985, 1),
  };
};
/** From where on it lies before the sill, from its middle, in heights: from its
 *  near arm, later from its rump. Soles and hem may press so far into the
 *  floor. */
const BEFORE = { arm: -0.2, rump: -0.47, sinks: 0.012 } as const,
  LOOKS_DOWN = 1.75 / 14.3;

/** At `t` of shot 4; before it, on its way up, less than 0. */
export function onTheSill(pyranda: Actor, t: number): Actor {
  const cuts = t + COMES_UP.seconds,
    lies = ease(t, ...GIVES_WAY),
    // The first pull brings its hind half up after it.
    across = 1 - ease(t, PULLS[0].at, PULLS[0].at + PULLS[0].long),
    below = 1 - ease(cuts, COMES_UP.heaves, COMES_UP.slaps + 0.06),
    lands = bump(cuts, COMES_UP.slaps + 0.06, COMES_UP.slaps + 0.34),
    reach = 2.6 * (1 - ease(cuts, COMES_UP.slaps - 0.1, COMES_UP.slaps)),
    { up, before, ...crawls } = crawling(Math.max(0, t), PULLS, lies, {
      across,
      reach,
    }),
    tilt = crawls.tilt - HEAVES.steep * below,
    /** How high its picture's middle is over the sill's line. */
    middle = up + FLOOR_UNDER / RIG_TALL + 0.5 - HEAVES.deep * below,
    breath = mix(Math.sin(t * 8), Math.sin((t - GIVES_WAY[1]) * 3.4), lies),
    come = clamp(comeBy(t, PULLS) / COMES),
    x = mix(FROM.x, TO.x, come),
    y = mix(FROM.y, TO.y, come),
    over = ease(t, ...FLIES_UP),
    /** The line that cuts it over the floor it lies on, in heights: the sill's,
     *  until its tail is over that too. */
    edge =
      (FLOOR_UNDER / RIG_TALL + LOOKS_DOWN * (y - THE_DOOR)) *
      (1 - ease(over, 0.8, 1));
  return {
    ...{ ...pyranda, says: undefined },
    ...crawls,
    at: {
      x,
      y,
      up: up - HEAVES.deep * below,
    },
    tilt,
    tail: tailAt(t, tilt),
    tailHangs: TAIL_HANGS * (1 - over) + HEAVES.deep * below * RIG_TALL,
    shades: mix(1, 0.5 * ease(below, 0.3, 0), across),
    aside: mix(crawls.aside ?? 0, 0.12, across),
    before: [
      ...(before ?? []),
      ...(over < 1
        ? [
            behindSill({
              hidden: 0.5 - middle + edge,
              turned: tilt,
              before:
                below > 0.1
                  ? undefined
                  : {
                      from: mix(BEFORE.rump, BEFORE.arm, across),
                      lower: edge + BEFORE.sinks,
                    },
              jamb: STAIRS_DOOR.x0 - x,
            }),
          ]
        : []),
    ],
    // Long along the floor, for a body so short.
    act: (s) =>
      s.squash(
        0.94 - 0.02 * breath - 0.05 * lands,
        1.3 + 0.02 * breath + 0.04 * lands,
      ),
  };
}
/** From so far under the sill, in heights, and so much steeper. */
const HEAVES = { deep: 0.8, steep: 26 } as const;
