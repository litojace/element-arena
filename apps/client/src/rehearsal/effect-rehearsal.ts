import type Phaser from "phaser";
import type { Ability, CharacterId } from "@arena/shared";
import { fxFor } from "../fx-engine";
import { movesOf, playMove, standFighters } from "./play-move";
import { StandInScene } from "./stand-in-scene";

/**
 * Every move of the match's champions, played once behind the loading screen
 * where nobody sees or hears it (docs/match-preload.md, "Effects are
 * rehearsed").
 *
 * The first time an effect plays, the browser compiles its code and what
 * stands still in it is cut into triangles (graphics-list/stills.ts): on an
 * older phone that made the first cast of a move stutter, and never the
 * second. Here that first time is over before the fight.
 */

/** Whose moves: a champion, and the colour they are drawn in. */
export interface Performer {
  champion: CharacterId;
  color: number;
}
/** What may be drawn: the graphics level's (battle-quality.ts). */
interface Level {
  particles: number;
}

/**
 * How long a frame goes on rehearsing (ms), at least and as a share of the
 * time the frame before took: a fast phone's loading screen keeps moving,
 * and a slow one's isn't held up for a hundred frames.
 */
const SLICE = { least: 8, share: 0.3, most: 60 };

/**
 * Who has played since the page opened: they needn't again. Not at another
 * graphics level either, which draws more or less of the same: Auto may step
 * in the middle of a practice fight, and must not bring its loading screen up.
 */
const played = new Set<string>();
const nameOf = ({ champion, color }: Performer) => `${champion} ${color}`;

interface Part {
  name: string;
  by: Performer;
  level: Level;
  moves: readonly Ability[];
}

export class EffectRehearsal {
  private waiting: Part[] = [];
  private on?: { stand: StandInScene; steps: Generator<void>; name: string };
  /** Frames played so far, for whoever watches that it goes on. */
  frames = 0;

  constructor(private readonly real: Phaser.Scene) {}

  /**
   * Whether all of `cast` have played their moves. Who hasn't is next, at
   * this graphics level, a slice each frame (step).
   */
  ready(cast: readonly Performer[], level: Level) {
    this.waiting = cast.flatMap((by) => {
      const name = nameOf(by);
      return played.has(name) || name === this.on?.name
        ? []
        : [{ name, by, level, moves: movesOf(by.champion) }];
    });
    return !this.waiting.length && !this.on;
  }

  /** This frame's slice, the one before having taken `frameMs`. */
  step(frameMs: number) {
    const until =
      performance.now() +
      Math.min(SLICE.most, Math.max(SLICE.least, SLICE.share * frameMs));
    while ((this.on ??= this.next()) && performance.now() < until) {
      const { steps, name } = this.on;
      this.frames++;
      if (steps.next().done) this.finish(name);
    }
  }

  /** Stops where it is: the battle is over, or about to start. */
  close() {
    this.waiting = [];
    this.on?.stand.close();
    this.on = undefined;
  }

  private next() {
    const part = this.waiting.shift();
    if (!part) return undefined;
    const stand = new StandInScene(this.real);
    return { stand, name: part.name, steps: playAll(stand, part) };
  }

  private finish(name: string) {
    played.add(name);
    this.on?.stand.close();
    this.on = undefined;
  }
}

function* playAll(stand: StandInScene, { by, level, moves }: Part) {
  Object.assign(fxFor(stand.scene), { density: level.particles });
  standFighters(stand);
  for (const move of moves)
    try {
      yield* playMove(stand, move, by.color);
    } catch (error) {
      // It is only a rehearsal: the match starts all the same.
      console.error(
        `Rehearsing ${by.champion}'s ${move.id} at particles ${level.particles} failed`,
        error,
      );
    }
}
