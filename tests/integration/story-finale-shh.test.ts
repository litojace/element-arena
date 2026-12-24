// "Shh" (the finale's T3) in its own room, as the server plays it: what the
// player does to Fawnfare before it trusts them, and when the first Echoes
// come (docs/story/finale.md, section 7).
import { describe, expect, it } from "vitest";
import {
  RULES,
  blocked,
  blankInput,
  type Input,
} from "../../packages/shared/src/index";
import { STORY_ESCORTS } from "../../packages/shared/src/story/escort";
import { FINALE_T3 } from "../../packages/shared/src/story/chapters/finale";
import { SHY_START as S } from "../../packages/shared/src/story/shy-start";
import { careStep } from "../../apps/client/src/story/fawnfare/escort-look";
import { fullHealth } from "../../apps/client/src/battle/full-health";
import type { SpireArena } from "../../apps/server/src/spire";
import { openStage } from "../helpers/story-room";

function shh(pick: Parameters<typeof openStage>[1] = {}) {
  const room = openStage(FINALE_T3, pick);
  const arena = room.arena as unknown as SpireArena;
  const { me } = room;
  const fawn = arena.players.find((p) => p.body)!;
  let seq = 0;
  /** `seconds` of the player's hands, aimed at Fawnfare. */
  const play = (
    seconds: number,
    input: Partial<Input> = {},
    each?: () => void,
  ) => {
    for (let t = 0; t < seconds - 1e-6; t += 1 / RULES.tick) {
      arena.submit(me, {
        ...blankInput(),
        aimX: fawn.x,
        aimY: fawn.y,
        ...input,
        seq: ++seq,
      });
      arena.tick();
      each?.();
    }
  };
  const step = () => arena.snapshot().story!.shy!.step;
  const until = (wanted: string, input?: Partial<Input>) => {
    for (let i = 0; i < 600 && step() !== wanted; i++)
      play(1 / RULES.tick, input);
    expect(step()).toBe(wanted);
  };
  const echoes = () => arena.players.filter((p) => p.echo).length;
  return { ...room, arena, fawn, play, step, until, echoes };
}

describe("Shh, in its own room", () => {
  it("opens with both on open floor, and a clear way between and behind", () => {
    const { me, fawn } = shh();
    expect(fawn).toMatchObject(S.start);
    expect(me).toMatchObject({ x: S.start.x, y: S.start.y + S.apart });
    for (let y = 60; y <= RULES.height - 60; y += 10)
      expect(blocked(S.start.x, y), `y ${y}`).toBe(false);
  });

  it("backs away as you walk at it", () => {
    const { me, fawn, play, step } = shh();
    const from = fawn.y,
      apart = me.y - fawn.y;
    play(1, { dy: -1 });
    expect(step()).toBe("back");
    expect(from - fawn.y).toBeGreaterThan(150);
    expect(Math.abs(me.y - fawn.y - apart)).toBeLessThan(5);
  });

  it("lets no Echo in before the two have looked at each other and the camera is out", () => {
    const { arena, until, play, echoes } = shh();
    until("look");
    const looked = arena.time;
    until("heel");
    expect(echoes()).toBe(0);
    while (!echoes() && arena.time < looked + 20) play(1 / RULES.tick);
    expect(arena.time - looked).toBeGreaterThanOrEqual(S.look + S.out - 0.05);
    expect(echoes()).toBe(2);
  });

  it("has the allies stand and watch until it is over, then fight", () => {
    const { arena, me, until, play, echoes } = shh();
    const allies = arena.heroes().filter((p) => p !== me);
    expect(allies.map((p) => p.character)).toEqual(["cindrake", "auralynx"]);
    const stood = allies.map((p) => [p.x, p.y]);
    until("look");
    play(S.look + S.out - 0.2);
    expect(allies.map((p) => [p.x, p.y])).toEqual(stood);
    expect(arena.snapshot().projectiles).toEqual([]);
    for (let i = 0; i < 300 && !echoes(); i++) play(1 / RULES.tick);
    play(3);
    expect(allies.map((p) => [p.x, p.y])).not.toEqual(stood);
  });

  it("isn't hurt by any champion's cast, but hops back from it", () => {
    for (const [name, cast] of [
      ["basic attack", { basic: true }],
      ["first skill", { skill: 0 }],
      ["second skill", { skill: 1 }],
      ["third skill", { skill: 2 }],
    ] as [string, Partial<Input>][]) {
      for (const pick of ["voltkit", "wombolder", "mystowl"] as const) {
        const { fawn, play, step, until, echoes } = shh({ pick });
        const seen = new Set<string>();
        play(1.2, cast, () => seen.add(step()));
        const which = `${pick}'s ${name}`;
        expect([...seen], which).toContain("back");
        expect(fawn.hp, which).toBe(STORY_ESCORTS.fawnfare.health);
        expect(fawn.statuses, which).toEqual([]);
        expect(echoes(), which).toBe(0);
        // Hold still, and it comes all the same.
        until("look");
      }
    }
  });

  it("backs off from a dash into it, unhurt, and comes back", () => {
    const { me, fawn, play, step, until } = shh();
    play(0.3, { dy: -1, dash: true });
    expect(step()).toBe("back");
    expect(me.y).toBeLessThan(S.start.y + S.apart - 100);
    expect(me.y - fawn.y).toBeGreaterThan(S.apart * 0.9);
    expect(fawn.hp).toBe(STORY_ESCORTS.fawnfare.health);
    until("look");
  });

  it("is looked after from then on: its own steps, its own full health", () => {
    const { arena, fawn, play, until } = shh();
    until("heel");
    play(S.out - 0.1);
    expect(careStep(arena.snapshot().story)?.step).toBe("heel");
    play(0.2);
    play(0.9, { dy: -1 });
    expect(careStep(arena.snapshot().story)?.step).toBe("follow");
    expect(fullHealth(arena.snapshot(), fawn)).toBe(
      STORY_ESCORTS.fawnfare.health,
    );
  });
});
