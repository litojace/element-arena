/**
 * What a shot of the Plaza is (README.md here): the game's own Plaza with
 * made-up players in it, each walked by a little list of things to do. The
 * Plaza's rules move them (PlazaWorld, in the page): a pad throws whoever
 * stands on it, a kick goes where the pitch sends it. Only the list is ours.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type { PetSpecies } from "../../../packages/shared/src/pets";
import type {
  PlazaEmote,
  PlazaPairEmoteId,
} from "../../../packages/shared/src/plaza";
import type { MatchMove } from "./match-camera";
import type { OrbPlan } from "./tools/orb-player";

export type Place = [x: number, y: number];
export type Area = { x: Place; y: Place };
/** One thing a player does, `at` seconds into the shot (its warm-up is < 0). */
export type Deed = { at: number } & (
  | { walk: Place }
  /** Runs for the orbs that fall in this part of the square, one by one. */
  | { orbs: Area }
  /** Runs the track clockwise in lane `lap` (0 inside, 1 outside), jumping
   * each hurdle but the ones it `trips` over (from 0, in the shot's order);
   * `pace`: of full speed, for a stroll. */
  | { lap: number; trips?: number[]; pace?: number }
  | { jump: true }
  | { dash: true }
  /** A KICK (the ball at its feet), aimed this way. */
  | { kick: Place }
  /** Gets behind the ball and runs it toward this spot (a dribble). */
  | { dribble: Place }
  /** Plays Orb Ball by this plan (tools/orb-player.ts), its clock from `at`. */
  | { orb: OrbPlan }
  /** Walks there at full speed, then stands (tools/orb-play-search.ts). */
  | { head: Place }
  | { emote: PlazaEmote }
  | { pair: PlazaPairEmoteId; with: string }
  | { gift: "golden" | "rainbow" }
  /** Stands and gasps for so many seconds (gasp.ts; Astrabun only). */
  | { gasp: number }
  /** Drinks a Volt Boba: the Plaza's own boost, and its burst of bolts. */
  | { boba: true }
);
export type Visitor = {
  id: string;
  character: CharacterId;
  from: Place;
  /** The pet that follows them: its species and skin (packages/shared/src/pets.ts). */
  pet?: { species: PetSpecies; skin: string };
  deeds?: Deed[];
};
/** The whole state of a match, as the server had it. */
export type MatchState = {
  match: Record<string, unknown> & {
    bots: ({ id: number } & Record<string, unknown>)[];
    last: number | null;
    shy: { id: number; left: number } | null;
  };
  score: [number, number];
};
export type PlazaScene = {
  seconds: number;
  /** Seconds lived before the shot, so nobody starts it from standing. */
  warm: number;
  /** Time of day, 0 to 1 (0.42 is midday, 0.86 night). */
  tod: number;
  /** Seconds since an Orb Shower began as the shot opens; none if left out. */
  shower?: number;
  people: Visitor[];
  /** The middle of the picture. `follow`: this far from the middle of its
   * people, a little behind them, as the game's own camera is; the player who
   * watches stands clear of it, left of `watchedFrom`. */
  look:
    | { over: Place }
    /** A real match, wide (match-camera.ts). */
    | {
        ball: Place[];
        match: MatchMove[];
        bots?: Place[][];
        watchedFrom: Place;
      }
    | { follow: Place; watchedFrom: Place }
    /** After the ball, this far from it, smoothly (Orb Ball). */
    | {
        ball: Place;
        watchedFrom: Place;
        /** This much closer (zoom times) while one of our people has the
         *  ball, easing back for the shot. */
        closer?: number;
        /** Until then (s) this zoom, further out: the Reel's opening
         *  (opening.ts) shows the film in a window. */
        wide?: { until: number; zoom: number };
        /** After the goal, from `at` (s): in on whoever cheers. */
        cheer?: { at: number; on: Place; zoom: number };
      }
    | {
        moves: CameraMove[];
        watchedFrom: Place;
        /** The picture as the film opens, on its way from another take. */
        enters?: { at: Place; speed: Place };
      };
  /** The ball where the shot's warm-up starts, instead of the middle. */
  ball?: Place;
  /** The last frame it is still held there (else -3, 0.1 s before the film;
   *  the one who plays sets off then too). */
  heldTill?: number;
  /** Where it lies till that frame, if not there: out of the picture. */
  waits?: Place;
  /** …and its speed then (px/s): a pass or a clearance on its way. */
  roll?: Place;
  /** Where the pitch's bots stand as the shot starts, as in a match a moment
   * in: side 0 keeps the left goal, side 1 the right (plaza-pitch.ts). */
  bots?: { keeper0?: Place; field0?: Place; keeper1?: Place; field1?: Place };
  /** The pitch's score as the shot starts: [blue (left number), red]. */
  score?: [number, number];
  /** A real match of the four bots, on from this moment of it
   *  (orb-matches/, tools/orb-match-replay.ts): nobody and nothing else is
   *  laid. It goes on from the film's first frame. */
  match?: MatchState;
  /** The pitch's four own players take part. */
  pitch?: true;
  /** Our people drawn where they are now, not a moment in the past. */
  now?: true;
  /** A thin ring in its side's color under each of the pitch's four: ours,
   *  not the game's (README.md here). */
  teamRings?: true;
  /** No flock of birds happens to cross it. */
  clearSky?: true;
  /** Without the reeds that stand on the grass by the dock: their stems end
   *  flat above it (a fault of the art, told to the Plaza's session). */
  noReeds?: true;
  /** The Plaza's corgi keeps out of the picture, here. */
  dog?: Place;
  /** The orb that falls here is gold (chance picks its colour too). */
  gold?: Place;
  /** Where chance drops the shower's orbs, in turn (then anywhere). */
  orbs?: Place[];
  /** The bubble over whoever plays an emote shows. */
  bubbles?: true;
  /** Whose screen it is: the gold ring lies under them, as under yours. */
  you?: string;
  /** What the game leaves to chance is drawn from this. */
  seed: number;
  /** The page's own player's champion (Pyranda when left out). */
  me?: CharacterId;
};

/** From `at` on the picture eases to (and stays with) the middle of `on`. */
export type CameraMove = {
  at: number;
  /** People by name, or one place. */
  on: string[] | Place;
  /** This far from it (px). */
  off?: Place;
  /** Zoom times the game's nearest. */
  zoom?: number;
};

/** The share of the way to its people a following picture goes each frame. */
const KEEP_UP = 0.12;
/** ...and after the ball, a little slower, so a kick never jerks it. */
const BALL_KEEP_UP = 0.07;
/** Where the picture looks next, with its people at `where` now. */
export function lookNext(
  look: PlazaScene["look"],
  where: { x: number; y: number }[],
  last: Place | null,
  ball?: { x: number; y: number },
  /** The share of the way it goes this frame (Orb Ball). */
  rate = BALL_KEEP_UP,
): Place {
  if ("over" in look) return look.over;
  if ("match" in look || "moves" in look)
    throw new Error("its own camera looks for this one");
  if ("ball" in look) {
    const want = [ball!.x + look.ball[0], ball!.y + look.ball[1]];
    return want.map((w, i) =>
      last ? last[i] + (w - last[i]) * rate : w,
    ) as Place;
  }
  const middle = (["x", "y"] as const).map(
    (axis, i) =>
      where.reduce((sum, at) => sum + at[axis], 0) / where.length +
      look.follow[i],
  );
  return middle.map((want, i) =>
    last ? last[i] + (want - last[i]) * KEEP_UP : want,
  ) as Place;
}
