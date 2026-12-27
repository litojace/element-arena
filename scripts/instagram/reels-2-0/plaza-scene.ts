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

import { eased } from "./camera";

export type Place = [x: number, y: number];
export type Step = [at: number, x: number, y: number];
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
  /** The costume it wears, by its Shop id; its default look if left out. */
  skin?: string;
  from: Place;
  deeds?: Deed[];
};
export type PlazaScene = {
  seconds: number;
  /** When its big moment is in the picture: the Reel puts it on a beat. */
  blow?: number;
  /** Seconds lived before the shot, so nobody starts it from standing. */
  warm: number;
  /** Time of day, 0 to 1 (0.42 is midday, 0.86 night). */
  tod: number;
  /** It is an Orb Shower, and these are all its orbs: too many at once in the
   * picture and nobody knows whom to watch. None if left out. */
  orbs?: Orb[];
  people: Visitor[];
  /** Somebody fishes from the dock (plaza-angler.ts). */
  angler?: Angler;
  /** The middle of the picture. `follow`: this far from the middle of its
   * people, a little behind them, as the game's own camera is; the player who
   * watches stands clear of it, left of `watchedFrom`. `path`: from place to
   * place, by the second, setting off and stopping softly. */
  look:
    | { over: Place }
    | { follow: Place; watchedFrom: Place }
    | { path: Step[]; watchedFrom: Place };
  /** How many times nearer than `zoom`, by the second, eased as a path is. */
  closer?: [at: number, times: number][];
  /** How many points of the filmed page a step of the Plaza takes, 2 at most
   * (the ground turns soft): the picture is 540 / zoom by 960 / zoom. */
  zoom: number;
  /** The ball where the shot's warm-up starts, instead of the middle. */
  ball?: Place;
  /** What the game leaves to chance is drawn from this. */
  seed: number;
};

/** The same shot, begun `early` seconds sooner: the Reel's opening shows those. */
export const startsEarly = (early: number, scene: PlazaScene): PlazaScene => {
  const later = <T extends [number, ...unknown[]]>([at, ...rest]: T) =>
    [at + early, ...rest] as T;
  const { look, people, orbs, closer, angler } = scene;
  if (angler) throw new Error("startsEarly: not made for somebody who fishes");
  return {
    ...scene,
    seconds: scene.seconds + early,
    blow: scene.blow === undefined ? undefined : scene.blow + early,
    people: people.map((p) => ({
      ...p,
      deeds: p.deeds?.map((d) => ({ ...d, at: d.at + early })),
    })),
    orbs: orbs?.map(later),
    closer: closer?.map(later),
    look: "path" in look ? { ...look, path: look.path.map(later) } : look,
  };
};

/** Whoever fishes, in its default look: what it catches (a PLAZA_FISH id), and
 * when its line goes out, a fish bites, and it reels (s into the shot). */
export type Angler = {
  character: CharacterId;
  fish: string;
  casts: number;
  bites: number;
  reels: number;
};

/** On the frame nearest its second, and on that one only. */
export const isDue = (at: number, t: number, dt: number) =>
  Math.round((t - at) / dt) === 0;

/** An orb that starts to fall `at` seconds into the shot (before it: < 0). */
export type Orb = [at: number, x: number, y: number];

/** How many times nearer the picture is, `seconds` in. */
export const closerNow = ({ closer }: PlazaScene, seconds: number) =>
  closer ? eased(closer, seconds)[1] : 1;

/** The share of the way to its people a following picture goes each frame. */
const KEEP_UP = 0.12;
/** Where the picture looks next, `seconds` in, with its people at `where`. */
export function lookNext(
  look: PlazaScene["look"],
  seconds: number,
  where: { x: number; y: number }[],
  last: Place | null,
): Place {
  if ("over" in look) return look.over;
  if ("path" in look) {
    const [, x, y] = eased(look.path, seconds);
    return [x, y];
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
