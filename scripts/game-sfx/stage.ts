import {
  RULES,
  blankInput,
  packSnapshot,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import type { FilmedSkill } from "../skill-sfx/kit-dump";

/** A scene of the real simulation, played by hand (scenes.ts, boss-scenes.ts). */

export const DT = 1 / RULES.tick;
const LEAD_IN = 0.5,
  TAIL = 0.9;
export type Point = { x: number; y: number };
interface Press {
  aim?: Point;
  basic?: boolean;
  dash?: boolean;
  jump?: boolean;
  moveX?: number;
}

/** What `make` rolls at random comes out the same each time. */
export function seeded<T>(make: () => T): T {
  const { random } = Math;
  const getRandomValues = crypto.getRandomValues.bind(crypto);
  let seed = 4242;
  const next = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  Math.random = next;
  crypto.getRandomValues = ((into: Uint32Array) =>
    into.map((_, i) => (into[i] = next() * 2 ** 32))) as never;
  try {
    return make();
  } finally {
    Math.random = random;
    crypto.getRandomValues = getRandomValues;
  }
}
/** An arena played by hand, every tick kept. */
export class Stage {
  snaps: unknown[] = [];
  scenes: FilmedSkill[] = [];
  /** Their health is held full, so nobody falls out of turn. */
  held = new Map<Fighter, number>();
  presses = new Map<Fighter, Press>();
  /** What only your own screen knows to play, and when (offline-game.ts). */
  cues: { at: number; id: string }[] = [];
  // The arena's own protected parts are used: a stage, not a player.
  constructor(public arena: any) {}

  tick() {
    for (const [p, hp] of this.held) p.hp = hp;
    for (const p of this.arena.players as Fighter[]) {
      if (p.raidBoss) continue;
      const press = this.presses.get(p) ?? {};
      const aim = press.aim ?? { x: p.x + 100, y: p.y };
      this.arena.submit(p, {
        ...blankInput(),
        seq: p.ack + 1,
        aimX: aim.x,
        aimY: aim.y,
        ...(({ aim: _, ...rest }) => rest)(press),
      });
    }
    this.presses.clear();
    this.arena.tick(DT);
    this.snaps.push(
      JSON.parse(JSON.stringify(packSnapshot(this.arena.snapshot()))),
    );
  }
  get now() {
    return this.snaps.length * DT;
  }
  cue(id: string) {
    this.cues.push({ at: this.now, id });
  }
  wait(seconds: number) {
    for (let i = 0; i < Math.round(seconds * RULES.tick); i++) this.tick();
  }
  until(done: () => boolean, longest = 10) {
    const from = this.now;
    while (!done()) {
      if (this.now - from > longest)
        throw new Error(`scenes.ts: a scene never ended (${longest} s)`);
      this.tick();
    }
  }
  scene(id: string, name: string, act: () => void) {
    const from = this.now;
    this.wait(LEAD_IN);
    act();
    this.wait(TAIL);
    this.scenes.push({ id, name, from, to: this.now });
  }
}
export const put = (p: Fighter, at: Point) => {
  Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0 });
};
export const add = (stage: Stage, id: string, champion: CharacterId): Fighter =>
  stage.arena.add(id, id, champion);
