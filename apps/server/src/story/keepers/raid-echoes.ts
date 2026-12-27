/**
 * Echoes on a raid's court, for a Keeper's phase: seated at the court's
 * edge, played by the game's own bots, and gone a moment after they fall.
 * A raid room has none of its own (the Spire's rooms do, spire.ts); which
 * champions come, when, and how strong they are is each phase's.
 */
import {
  CHARACTERS,
  type CharacterId,
  type Fighter,
} from "../../../../../packages/shared/src/index.js";
import { storyEchoName } from "../../../../../packages/shared/src/story/names.js";
import type { StoryBotLevel } from "../../../../../packages/shared/src/story/types.js";
import { BotBrain } from "../../bot.js";
import type { RaidArena } from "../../raid.js";
import type { Point } from "../../court-route.js";

/** A beaten Echo lies this long before it leaves the court (s), as the Spire's. */
const LIES = 0.8;

export class RaidEchoes {
  /** Everyone who came, in order: who hunts whom goes by it. */
  private readonly came: string[] = [];
  private readonly fellAt = new Map<string, number>();

  constructor(
    private readonly arena: RaidArena,
    private readonly level: StoryBotLevel,
  ) {}

  /** Those still standing. */
  standing() {
    return this.arena.players.filter((p) => p.echo && p.hp > 0);
  }

  /** How many came before this one, or -1 for anyone else. */
  orderOf(id: string) {
    return this.came.indexOf(id);
  }

  /** An Echo of `champion` steps out at the entrance farthest from `from`. */
  appear(champion: CharacterId, entrances: readonly Point[], from: Point) {
    const { arena } = this;
    const taken = this.standing();
    const room = (at: Point) =>
      Math.hypot(at.x - from.x, at.y - from.y) +
      Math.min(300, ...taken.map((p) => Math.hypot(p.x - at.x, p.y - at.y)));
    const at = entrances.reduce((a, b) => (room(b) > room(a) ? b : a));
    const id = `story-echo-${++arena.serial}`;
    const echo = arena.add(
      id,
      storyEchoName(CHARACTERS[champion].name),
      champion,
    );
    Object.assign(echo, {
      team: 1,
      echo: true,
      ready: true,
      locked: true,
      x: at.x,
      y: at.y,
      angle: Math.atan2(from.y - at.y, from.x - at.x),
    });
    const dice = (arena.raid.seed + arena.serial * 7919) % 999983;
    arena.bots.set(id, new BotBrain(id, this.level, dice + 1));
    this.came.push(id);
    return echo;
  }

  /** Those who fell leave the court. Called every tick. */
  step() {
    const { arena, fellAt } = this;
    for (const p of arena.players)
      if (p.echo && p.hp <= 0 && !fellAt.has(p.id))
        fellAt.set(p.id, arena.time);
    for (const [id, at] of fellAt)
      if (arena.time >= at + LIES) {
        fellAt.delete(id);
        this.remove(id);
      }
  }

  /** The dream lets them all go: they fall where they stand. */
  dismiss() {
    for (const p of this.standing()) p.hp = 0;
  }

  private remove(id: string) {
    this.arena.bots.delete(id);
    this.arena.players = this.arena.players.filter((p: Fighter) => p.id !== id);
  }
}
