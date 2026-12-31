/**
 * Chapter 7's story phase, "One Beat" (docs/story/chapter-7.md on
 * claude/story-design, section 8), as numbers and shapes both sides read:
 * the server plays it (apps/server/src/story/keepers/storm-twins-beat.ts)
 * and says where it is (`raid.story.beat`), the client draws it
 * (apps/client/src/story/keepers/storm-twins-fx.ts).
 */
import { STORM_TWINS, type StormPoint } from "../raid-storm-twins.js";

export const ONE_BEAT = {
  /** It begins at this share of each twin's health. */
  at: 0.05,
  /** Strikes in sync that end it, and misses that lose a go. */
  beats: 3,
  misses: 3,
  /** The ribbon brightens from dim to full over this long (s). */
  glow: 2,
  /** A strike this close to the beat, either side, is in sync (s); eased. */
  window: 0.5,
  easedWindow: 1,
  /** From a beat to the next glow (s): so one beat every 4 s. */
  rest: 2,
  /** Before a go's first glow, time to read its line (s): the phase's first go, the next ones. */
  leadIn: { first: 3.5, again: 0.6 },
  /** This long after a beat a twin's lane is drawn, and then it bolts (s). */
  lane: { after: 0.5, delay: 1.1 },
  /**
   * The swing after a beat: the ribbon winds back, then sweeps across the
   * Ring like a skipping rope, its middle this far to either side (px). A
   * miss makes the next one `grows` times wider and faster.
   */
  swing: {
    after: 1.2,
    winds: 0.55,
    sweeps: 1.1,
    settles: 0.35,
    reach: 210,
    grows: 1.2,
  },
  /** Half the ribbon's width, the Link Beam's: what the sweep touches. */
  width: STORM_TWINS.link.width,
  /** From the last strike to the end: both ring, and the ribbon hangs slack (s). */
  rings: 2,
} as const;

/** One swing of the ribbon. */
export interface RibbonSwing {
  /** It starts to wind back (room time). */
  from: number;
  /** How long the sweep takes, and how far to each side it goes. */
  sweeps: number;
  reach: number;
  /** The side it winds back to: 1 is left of the way from Fizz to Crackle. */
  side: 1 | -1;
}

/** The phase's beat, as the room plays it (`raid.story.beat`). */
export interface OneBeatState {
  /** The two twins' fighter ids: Fizz is the player's, Crackle Coilemur's. */
  fizz: string;
  crackle: string;
  /** Where Fizz is: the answer arrow's end (the HUD reads the raid, not its fighters). */
  fizzAt: StormPoint;
  /** The ribbon brightens from `from` and is at its fullest at `at` (room time). */
  from: number;
  at: number;
  /** How close to `at` a strike has to land (s). */
  window: number;
  /** The player struck too soon: this beat is spent since then. */
  spentAt?: number;
  swing?: RibbonSwing;
  /** When each lit pip lit (room time). */
  lit: number[];
  /** When the last beat was missed. */
  missedAt?: number;
  /** The third miss: the ribbon snapped, and the go is over. */
  snappedAt?: number;
  /** Misses in this go. */
  misses: number;
  /** The third in sync: both twins ring, and the ribbon hangs slack. */
  rangAt?: number;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/** How bright the ribbon is at `time`: 0 dim, 1 at its fullest; always a ramp. */
export function ribbonGlow(beat: OneBeatState, time: number) {
  const up = smooth((time - beat.from) / (beat.at - beat.from));
  // Both ring: it goes on to its fullest, holds, and dims as it goes slack.
  if (beat.rangAt !== undefined) {
    const { rings } = ONE_BEAT;
    const since = time - beat.rangAt - rings / 2;
    return Math.min(up, 1 - smooth(since / (rings / 2)));
  }
  const after = 1 - smooth((time - beat.at) / 0.6);
  // A spent beat fades out where it was: there is nothing left to meet.
  const spent =
    beat.spentAt === undefined ? 1 : 1 - smooth((time - beat.spentAt) / 0.4);
  return Math.min(up, after) * spent;
}

/** The sweep is under way: only now does the ribbon hurt. */
export function ribbonSweeps(swing: RibbonSwing | undefined, time: number) {
  if (!swing) return false;
  const since = time - swing.from - ONE_BEAT.swing.winds;
  return since >= 0 && since <= swing.sweeps;
}

/** How far to the side the ribbon's middle is at `time` (px; `side` 1 is positive). */
export function ribbonSag(swing: RibbonSwing | undefined, time: number) {
  if (!swing) return 0;
  const { winds, settles } = ONE_BEAT.swing;
  const since = time - swing.from;
  const swept = since - winds;
  const share =
    since <= 0
      ? 0
      : swept <= 0
        ? smooth(since / winds)
        : swept <= swing.sweeps
          ? 1 - 2 * smooth(swept / swing.sweeps)
          : smooth((swept - swing.sweeps) / settles) - 1;
  return share * swing.reach * swing.side;
}

/** The points the ribbon runs through from Fizz to Crackle, its middle `sag` px to the side. */
export function ribbonPoints(
  fizz: StormPoint,
  crackle: StormPoint,
  sag: number,
  pieces = 10,
): StormPoint[] {
  const dx = crackle.x - fizz.x,
    dy = crackle.y - fizz.y,
    length = Math.hypot(dx, dy) || 1;
  return Array.from({ length: pieces + 1 }, (_, i) => {
    const u = i / pieces,
      out = 4 * u * (1 - u) * sag;
    return {
      x: fizz.x + dx * u - (dy / length) * out,
      y: fizz.y + dy * u + (dx / length) * out,
    };
  });
}
