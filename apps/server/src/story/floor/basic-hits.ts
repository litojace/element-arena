/**
 * Your basic attacks that reached someone, from the room's own events: what
 * a floor game asks instead of counting health. Each is told once.
 */
import type { Fighter } from "../../../../../packages/shared/src/index.js";
import type { Arena } from "../../simulation.js";

export class BasicHits {
  private lastEvent: number;

  constructor(
    private readonly arena: Arena,
    private readonly player: Fighter,
  ) {
    this.lastEvent = arena.events.at(-1)?.id ?? 0;
  }

  /** Whom they reached since the last call, one id a hit. */
  read(): string[] {
    const { arena, player } = this;
    const basic = arena.kit(player).basic.id;
    const reached: string[] = [];
    for (const e of arena.events) {
      if (e.id <= this.lastEvent) continue;
      this.lastEvent = e.id;
      if (
        e.kind === "hit" &&
        e.source === player.id &&
        e.abilityId === basic &&
        e.target
      )
        reached.push(e.target);
    }
    return reached;
  }
}
