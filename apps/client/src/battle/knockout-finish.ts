/**
 * Plays a knockout finish (skins/knockout-fx.ts) over the fighter who was
 * just knocked out: the finish worn by whoever the server credits with the
 * knockout. Drawing only, through the effects engine's layers: it never
 * touches the fight, its timing or the camera (docs/knockout-finishes.md).
 */
import type {
  GameEvent,
  Snapshot,
} from "../../../../packages/shared/src/index";
import type { HeldFallen } from "../animation/controller";
import { fadeInOut } from "../animation/fade-curves";
import type { SkinLook } from "../creature-design";
import type { Fx } from "../fx-engine";
import type { FinishSoundId } from "../sounds/sound-files";
import {
  type KnockoutCue,
  type KnockoutFinish,
} from "../skins/knockout/finish";
import { type PosedRig, dimFighter, fallenOf } from "../skins/knockout/fallen";
import { KNOCKOUT_FINISHES, heldPictures } from "../skins/knockout-fx";

/** Just behind or in front of a fighter: a tenth of a ground pixel. */
const HAIR = 1e-5;
/**
 * The small version's depth, under everything a fight draws on the ground:
 * ArenaScene's danger zones, shadows and rings are at 0, the floor's picture
 * at -10.
 */
export const GROUND_DEPTH = -1;
/** Reduce motion: the held pictures' fades, as shares of its time. */
const STILL_FADE = 0.2;

interface Show {
  finish: KnockoutFinish;
  /** The full show (the knockout ended the round), or the small one. */
  full: boolean;
  start: number;
  /** Where they fell (the small version stays there). */
  x: number;
  y: number;
  /** Cues still to play. */
  cues: KnockoutCue[];
}
/** The fallen fighter as the scene draws it this frame. */
export interface FallenView {
  x: number;
  y: number;
  /** The ground under its feet. */
  feetY: number;
  /** Screen units per rig unit. */
  scale: number;
  depth: number;
  hp: number;
  /** Its rig, for the room it takes up as it lies (from (x, y), lifted). */
  rig: PosedRig;
  /** The skin it wears. */
  skin: SkinLook | null;
}
export type PlayCue = (
  sound: FinishSoundId,
  spot: { x: number; y: number },
  small: boolean,
) => void;

type Fight = Pick<Snapshot, "players" | "raid">;
const wornBy = (
  player: Fight["players"][number] | undefined,
): KnockoutFinish | undefined =>
  KNOCKOUT_FINISHES[player?.raidLook?.knockout ?? ""];

/**
 * The recordings this match's finishes may play, each once: they are loaded
 * behind its loading screen (../battle-music.ts, matchSounds). None in raids
 * and the Spire, where none plays (finishFor).
 */
export function finishSounds(state: Fight): FinishSoundId[] {
  if (state.raid) return [];
  const worn = state.players.flatMap((p) => wornBy(p) ?? []);
  return [
    ...new Set(
      worn.flatMap((f) => [...f.cues, ...f.groundCues].map((c) => c.sound)),
    ),
  ];
}

/**
 * The finish a hit's knockout plays, or null: none for a knockout nobody
 * else is credited with (the closing ring, overtime), and none in raids and
 * the Spire (the Story's stages in those rooms included), where a boss's
 * fall has its own ending.
 */
export function finishFor(
  event: GameEvent,
  state: Fight | null | undefined,
): KnockoutFinish | null {
  if (event.kind !== "hit" || !event.ko || !event.target || !state) return null;
  if (state.raid || !event.source || event.source === event.target) return null;
  return wornBy(state.players.find((p) => p.id === event.source)) ?? null;
}

export class KnockoutFinishes {
  /** The show over each fallen fighter, by its id. */
  private readonly shows = new Map<string, Show>();

  constructor(private readonly play: PlayCue) {}

  /** A battle event: starts a show if it is a knockout with a finish. */
  note(event: GameEvent, state: Snapshot | null | undefined, now: number) {
    const finish = finishFor(event, state);
    if (!finish) return;
    const full = state!.phase !== "playing";
    this.shows.set(event.target!, {
      finish,
      full,
      start: now,
      x: event.x,
      y: event.y,
      cues: [...(full ? finish.cues : finish.groundCues)],
    });
  }
  clear() {
    this.shows.clear();
  }
  /** How far a show holds this fighter off the ground now, in rig units. */
  lift(id: string, now: number, reduced: boolean) {
    const show = this.shows.get(id);
    if (!show?.full || !show.finish.lift) return 0;
    const t = (now - show.start) / 1000;
    if (t >= show.finish.length) return 0;
    if (!reduced) return show.finish.lift(t);
    return show.finish.lift(show.finish.still) * stillAlpha(t, show.finish);
  }
  /** How a show holds this fighter now, if it does (the rig's pose). */
  hold(id: string, now: number, reduced: boolean): HeldFallen | undefined {
    const show = this.shows.get(id);
    const hold = show?.full ? show.finish.hold : undefined;
    if (!show || !hold) return undefined;
    const { finish } = show,
      t = Math.min((now - show.start) / 1000, finish.length);
    if (!reduced || t === finish.length) return hold(t);
    // The held picture's: it comes and goes as the picture does.
    const held = hold(finish.still),
      whole = stillAlpha(t, finish);
    return {
      ...held,
      solid: (held.solid ?? 0) * whole,
      shown: finish.leaves && t > finish.length / 2 ? whole : 1,
    };
  }
  /** This frame of the show over fighter `id`, if there is one. */
  draw(fx: Fx, id: string, at: FallenView, now: number) {
    const show = this.shows.get(id);
    if (!show) return;
    const { finish, full } = show;
    const t = (now - show.start) / 1000;
    // Up again (a new round): what is left of a full show has no one to
    // play over.
    const over = t >= (full ? finish.length : finish.groundLength);
    // One who leaves with the finish stays gone until then.
    if (over && full && finish.leaves && at.hp <= 0) return;
    if (over || (full && at.hp > 0)) {
      this.shows.delete(id);
      return;
    }
    while (show.cues.length && show.cues[0].at <= t)
      this.play(show.cues.shift()!.sound, full ? at : show, !full);
    const rich = fx.lavish;
    if (!full) {
      const alpha = fx.reduced
        ? fadeInOut(t / finish.groundLength, 0.2, 0.3)
        : 1;
      // The small version stays where they fell.
      const feet = show.y + (at.feetY - at.y);
      finish.ground(
        fx.layer(GROUND_DEPTH, show.x, feet, at.scale, alpha),
        fx.reduced ? GROUND_STILL : t,
        rich,
      );
      return;
    }
    const pictures = fx.reduced
      ? heldPictures(finish, t / finish.length)
      : [{ at: t, alpha: 1 }];
    const whole = fx.reduced ? stillAlpha(t, finish) : 1,
      body = fallenOf(at.rig, (at.y - at.feetY) / at.scale, at.skin);
    const dark = pictures.reduce(
      (sum, p) => sum + (finish.dim?.(p.at) ?? 0) * p.alpha,
      0,
    );
    if (dark > 0) dimFighter(at.rig.root, dark * whole);
    for (const { at: moment, alpha } of pictures)
      finish.full(
        fx.layer(at.depth - HAIR, at.x, at.feetY, at.scale, alpha * whole),
        fx.layer(at.depth + HAIR, at.x, at.feetY, at.scale, alpha * whole),
        moment,
        rich,
        body,
      );
  }
}
/** The moment of the small version Reduce motion holds (s). */
const GROUND_STILL = 0.42;
const stillAlpha = (t: number, finish: KnockoutFinish) =>
  fadeInOut(t / finish.length, STILL_FADE, STILL_FADE);
