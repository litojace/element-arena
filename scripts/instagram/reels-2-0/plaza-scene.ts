/**
 * What a shot of the Plaza is (README.md here): the game's own Plaza with
 * made-up players in it, each walked by a little list of things to do. The
 * Plaza's rules move them (PlazaWorld, in the page): a pad throws whoever
 * stands on it, a kick goes where the pitch sends it. Only the list is ours.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type {
  PlazaEmote,
  PlazaPairEmoteId,
} from "../../../packages/shared/src/plaza";

export type Place = [x: number, y: number];
export type Area = { x: Place; y: Place };
/** One thing a player does, `at` seconds into the shot (its warm-up is < 0). */
export type Deed = { at: number } & (
  | { walk: Place }
  /** Runs for the orbs that fall in this part of the square, one by one. */
  | { orbs: Area }
  /** Runs the track clockwise in lane `lap` (0 inside, 1 outside), jumping
   * each hurdle but the ones it `trips` over (from 0, in the shot's order). */
  | { lap: number; trips?: number[] }
  | { jump: true }
  | { dash: true }
  /** Shoots the ball this way, if it is near enough (the KICK button). */
  | { kick: Place }
  | { emote: PlazaEmote }
  | { pair: PlazaPairEmoteId; with: string }
  | { gift: "golden" | "rainbow" }
);
export type Visitor = {
  /** Its name too, which a goal and the stage's screen show. */
  id: string;
  character: CharacterId;
  from: Place;
  deeds?: Deed[];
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
  look: { over: Place } | { follow: Place; watchedFrom: Place };
  /** How many points of the filmed page a step of the Plaza takes, 2 at most
   * (the ground turns soft): the picture is 540 / zoom by 960 / zoom. */
  zoom: number;
  /** The ball where the shot's warm-up starts, instead of the middle. */
  ball?: Place;
  /** What the game leaves to chance is drawn from this. */
  seed: number;
};

/** The share of the way to its people a following picture goes each frame. */
const KEEP_UP = 0.12;
/** Where the picture looks next, with its people at `where` now. */
export function lookNext(
  look: PlazaScene["look"],
  where: { x: number; y: number }[],
  last: Place | null,
): Place {
  if ("over" in look) return look.over;
  const middle = (["x", "y"] as const).map(
    (axis, i) =>
      where.reduce((sum, at) => sum + at[axis], 0) / where.length +
      look.follow[i],
  );
  return middle.map((want, i) =>
    last ? last[i] + (want - last[i]) * KEEP_UP : want,
  ) as Place;
}
