/**
 * Trial only: plays a story room's player for them. The player's own brain
 * (Expert) walks and fights in the real room; foes' health is let down so a
 * fight takes seconds, and nobody on the player's side can fall unless the
 * run asks for a loss. The room itself decides the win, the stars and the
 * prize, as for any player.
 */
import {
  RULES,
  ULT_SLOT,
  blankInput,
  type Input,
} from "../../packages/shared/src/index";
import { BotBrain } from "../../apps/server/src/bot";
import type { Arena } from "../../apps/server/src/simulation";
import { storyRunOf } from "../../apps/server/src/story/story-arena";
import { octaveDancer } from "../../tests/helpers/octave-dancer";

export type Mode = "win" | "lose" | "off";
export interface Orders {
  mode: Mode;
  /** Star bits to count as earned (7: all three), whatever the fight did. */
  stars?: number;
  /** Extra ticks for each of the server's own. */
  speed: number;
  /** Share of a foe's full health taken each second. */
  drain: number;
}
const piloted = new WeakMap<Arena, (dt: number) => void>();

/** Drives this room's player from now on; call on every server tick. */
export function pilot(arena: Arena, orders: Orders) {
  const run = storyRunOf(arena);
  if (!run || orders.mode === "off") return;
  let drive = piloted.get(arena);
  if (!drive) {
    const id = run.start.playerId;
    const brain = new BotBrain(id, "expert", 4242);
    const dance = octaveDancer();
    const send = arena.submit.bind(arena);
    let seq = 1e6;
    /** Each fighter's full health: the most it was seen with. */
    const most = new Map<string, number>();
    // The client's idle hands would fight the pilot's.
    arena.enqueue = () => undefined;
    drive = (dt) => {
      const me = run.player(arena);
      if (!me || arena.phase !== "playing") return;
      const mine = arena.teamOf(me);
      const story = arena.snapshot().story;
      const floor = story?.octave || story?.tussle;
      let hands: Partial<Input>;
      if (story?.octave)
        hands = dance(story.octave, me, arena.players, arena.time);
      else if (story?.tussle) {
        const fawn = arena.players.find((p) => p.body);
        hands = {
          aimX: fawn?.x,
          aimY: fawn?.y,
          skill:
            (story.tussle as { step: string }).step === "bonk" ? ULT_SLOT : -1,
        };
      } else {
        // As for any bot, a raid room steers it (a Keeper's story phase).
        const steered = arena as unknown as {
          botInput(bot: typeof me, input: Input): Input;
        };
        hands = steered.botInput(me, brain.think(arena, me));
      }
      send(me, { ...blankInput(), ...hands, seq: ++seq });
      if (floor) return;
      for (const p of arena.players) {
        const full = Math.max(p.hp, most.get(p.id) ?? 0);
        most.set(p.id, full);
        const friend = arena.teamOf(p) === mine;
        if (orders.mode === "lose") {
          if (p === me || friend) p.hp = Math.min(p.hp, 1);
        } else if (friend) p.hp = Math.max(p.hp, full * 0.9);
        else if (p.hp > 1) p.hp = Math.max(1, p.hp - full * orders.drain * dt);
      }
    };
    piloted.set(arena, drive);
  }
  if (orders.stars !== undefined && !(run as { forced?: boolean }).forced) {
    (run as { forced?: boolean }).forced = true;
    let stars = run.stars;
    Object.defineProperty(run, "stars", {
      get: () => (stars ? stars | orders.stars! : stars),
      set: (v: number) => (stars = v),
    });
  }
  drive(1 / RULES.tick);
  for (let i = 0; i < orders.speed && arena.phase !== "finished"; i++) {
    arena.tick();
    drive(1 / RULES.tick);
  }
}
