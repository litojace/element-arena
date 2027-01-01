// The hits that have landed, each kept as long as its effect lasts
// (boss-performance.ts forgets them after 0.85 s). Their clock follows the
// frames but never runs ahead of the server, and stands still in a pause.
import type { Snapshot } from "@arena/shared";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { BossCast } from "../../boss-performance";
import { clamp } from "./motion";

export interface Landing<Extra = object> {
  /** Its age when the next warning came: kit/aftermath.ts. */
  warned?: number;
  cast: BossCast;
  /** Its warning as it last stood, for what a cast doesn't carry. */
  warning?: RaidWarning;
  age: number;
  /** How long it is drawn at all (s): what it leaves is gone by then. */
  life?: number;
  landed: number;
  /** How much of its light the warnings since have left (strike-light.ts). */
  clear?: number;
  /** What its effect keeps between frames (its broken shapes, its trail). */
  kept: Partial<Extra>;
}
export class Landings {
  private readonly all = new Map<number, Landing>();
  private warnings = new Map<number, RaidWarning>();
  private last = -1;
  private raid = -1;

  /** This frame's landings, given how long each kind of hit is seen. */
  follow(
    state: Snapshot,
    casts: readonly BossCast[],
    clock: number,
    life: (kind: BossCast["kind"]) => number | undefined,
  ) {
    const seed = state.raid?.seed ?? 0;
    if (seed !== this.raid || state.time < this.latest()) this.all.clear();
    this.raid = seed;
    const step =
      state.phase === "paused" || this.last < 0
        ? 0
        : clamp(clock - this.last, 0, 0.1);
    this.last = clock;
    for (const hit of this.all.values())
      hit.age = Math.max(
        hit.age,
        Math.min(hit.age + step, state.time - hit.landed + 0.1),
      );
    for (const cast of casts)
      if (!this.all.has(cast.id) && life(cast.kind))
        this.all.set(cast.id, {
          cast: { ...cast },
          warning: this.warnings.get(cast.id),
          age: cast.age,
          life: life(cast.kind),
          landed: state.time - cast.age,
          kept: {},
        });
    this.warnings = new Map((state.raid?.warnings ?? []).map((w) => [w.id, w]));
    for (const [id, hit] of this.all)
      if (hit.age > (life(hit.cast.kind) ?? 0)) this.all.delete(id);
    return this.all.values();
  }
  /** All that are still drawn, as of the last `follow`. */
  now() {
    return this.all.values();
  }
  /** What attacks of a kind have left, as of the last `follow`. */
  left(kind: BossCast["kind"]) {
    return [...this.all.values()].filter((hit) => hit.cast.kind === kind);
  }
  /** Whether this warning struck, and what it left is still seen. */
  has(id: number) {
    return this.all.has(id);
  }
  private latest() {
    let at = -Infinity;
    for (const hit of this.all.values()) at = Math.max(at, hit.landed);
    return at - 0.5;
  }
}
