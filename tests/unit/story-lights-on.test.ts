// Chapter 3's Keeper phase, "Lights On" (apps/server/src/story/keepers/
// inkpurr/), and what its allies do before it (inkpurr.ts), in Inkpurr's own
// room: the one light is carried, lost and hung; the real one is found by
// its shadow and must not be hit.
import { describe, expect, it, vi } from "vitest";
import {
  CHARACTERS,
  RULES,
  blankInput,
  type CharacterId,
} from "../../packages/shared/src/index";
import { GLOOMSHADE } from "../../packages/shared/src/raid";
import {
  LANTERN_HIDER,
  LANTERN_POSTS,
} from "../../packages/shared/src/story/lantern";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { BotBrain } from "../../apps/server/src/bot";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { GloomshadeArena } from "../../apps/server/src/raid-gloomshade";
import { INKPURR } from "../../apps/server/src/story/keepers/inkpurr";
import {
  LIGHTS_ON,
  lightsOnSetting,
} from "../../apps/server/src/story/keepers/inkpurr/numbers";

const HIT = CHARACTERS.voltkit.basic;

/** Inkpurr's room with a player and the two allies, as the story seats them. */
function yard({
  encore = false,
  pick = "voltkit" as CharacterId,
  seed = 1,
} = {}) {
  const arena = createRaidArena("YARD", "gloomshade") as GloomshadeArena;
  const me = arena.add("me", "Ana", pick);
  const dusk = arena.add("dusk", "Duskveil", "duskveil");
  const shado = arena.add("shado", "Shadopus", "shadopus");
  const seats = { playerId: "me", allies: ["dusk", "shado"], encore };
  arena.partyRule = {
    people: 1,
    selfRevive: true,
    health: 1,
    rites: false,
    rolls: false,
    companions: seats.allies,
  };
  arena.storyPhase = INKPURR.phase(seats);
  arena.storyHint = INKPURR.hint!(seats);
  arena.start();
  arena.phase = "playing";
  arena.raid.seed = seed * 7919;
  const boss = arena.boss()!;
  /** The room runs on, the player kept at `at`. */
  const wait = (seconds: number, at?: { x: number; y: number }) => {
    for (let i = 0; i < Math.round(seconds * RULES.tick); i++) {
      if (at) Object.assign(me, { x: at.x, y: at.y, vx: 0, vy: 0 });
      arena.tick();
    }
  };
  const allies = () => {
    for (const p of [dusk, shado])
      arena.bots.set(p.id, new BotBrain(p.id, "normal", 7));
  };
  const lantern = () => arena.raid.story!.lantern;
  /** The phase begins, the player in the middle. */
  const hold = () => {
    arena.raid.phase = 3;
    arena.damage(boss, 1e6, "me");
    Object.assign(me, { x: 800, y: 500 });
    Object.assign(dusk, { x: 760, y: 520 });
    Object.assign(shado, { x: 700, y: 600 });
    arena.tick();
  };
  /** The phase, up to the lantern in the player's hands. */
  const carry = () => {
    hold();
    wait(LIGHTS_ON.lit[0] + 0.2, { x: 760, y: 520 });
    expect(lantern()?.held).toBe("me");
  };
  /** The post the real one hides by. */
  const post = () =>
    LANTERN_POSTS.find((p) => p.x + LANTERN_HIDER.dx === boss.x)!;
  /** The copies can't swipe: they are sent far away each tick. */
  const alone = () => {
    arena.raid.warnings = [];
  };
  return {
    arena,
    me,
    dusk,
    shado,
    boss,
    wait,
    allies,
    lantern,
    hold,
    carry,
    post,
    alone,
  };
}

describe("Lights On begins", () => {
  it("puts every lantern out over a second, and hides the real one among 12 copies", () => {
    const { arena, boss, wait, hold, post } = yard();
    hold();
    expect(arena.raid.story).toMatchObject({ holding: true, of: 6, done: 0 });
    expect(arena.raid.message).toBe(STORY_LINES.c3WhichOne);
    expect(arena.raid.lanterns!.every((l) => l.lit)).toBe(true);
    wait(1.1);
    expect(arena.raid.lanterns!.some((l) => l.lit)).toBe(false);
    expect(arena.raid.decoys).toHaveLength(12);
    expect(post()).toBeDefined();
    // No light, no shadow.
    expect(arena.lit(boss.x, boss.y)).toBe(false);
    wait(1);
    expect(arena.raid.message).toBe(STORY_LINES.c3Me);
  });

  it("tells the player to stop hitting before anything else is asked of them", () => {
    const { arena, me, wait, hold } = yard();
    hold();
    const [, , me3, stop, carry] = LIGHTS_ON.says;
    wait(me3 + 0.1, me);
    expect(arena.raid.message).toBe(STORY_LINES.c3Me);
    wait(stop - me3, me);
    expect(arena.raid.message).toBe(STORY_LINES.c3StopHitting);
    wait(carry - stop, me);
    expect(arena.raid.message).toBe(STORY_LINES.c3YouCarry);
  });

  it("keeps saying so to a player who hits copies until they are Haunted", () => {
    const { arena, me, wait, hold } = yard();
    hold();
    wait(LIGHTS_ON.says[3] + 0.1, me);
    for (let i = 0; i < GLOOMSHADE.curse.haunted; i++) arena.popDecoy(0, me);
    expect(arena.raid.curses!.me.hauntedUntil).toBeGreaterThan(arena.time);
    expect(arena.raid.message).toBe(STORY_LINES.c3StopHitting);
  });

  it("says so once more on the first hit after the line has gone", () => {
    const { arena, me, boss, wait, hold } = yard();
    const hit = () => {
      arena.damage(boss, 10, "me", HIT);
      wait(0.1, me);
    };
    hold();
    const [, , , stop, carry] = LIGHTS_ON.says;
    // While it still shows, a hit neither changes nor spends it.
    wait(stop + 0.1, me);
    hit();
    wait(carry - stop, me);
    expect(arena.raid.message).toBe(STORY_LINES.c3YouCarry);
    hit();
    expect(arena.raid.message).toBe(STORY_LINES.c3StopHitting);
    // Once: the next hit leaves whatever is being said.
    arena.raid.message = STORY_LINES.c3YouCarry;
    hit();
    expect(arena.raid.message).toBe(STORY_LINES.c3YouCarry);
  });

  it("has Duskveil light its lantern and bring it to the player", () => {
    const { arena, me, wait, allies, lantern, hold } = yard();
    hold();
    allies();
    const far = { x: 1100, y: 640 };
    wait(LIGHTS_ON.lit[0] + 0.1, far);
    expect(lantern()?.held).toBe("dusk");
    wait(4, far);
    expect(lantern()?.held).toBe("me");
    // Its light goes with whoever carries it.
    expect(arena.lit(me.x, me.y)).toBe(true);
    wait(0.1, { x: 1300, y: 600 });
    expect(arena.lit(1300, 600)).toBe(true);
    expect(arena.lit(far.x, far.y)).toBe(false);
  });

  it("lets no champion's skill light the yard's own lanterns", () => {
    const { arena, me, wait, hold } = yard({ pick: "lumoth" });
    hold();
    wait(1.2);
    const [l] = arena.raid.lanterns!;
    Object.assign(me, { x: l.x, y: l.y + 40 });
    const flare = CHARACTERS.lumoth.skills.find(
      (s) => s.id === "radiant-flare",
    )!;
    arena.cast(me, flare);
    expect(l.lit).toBe(false);
  });
});

describe("the lantern", () => {
  it("is knocked loose by a swipe, which warns as long as the raid's lunge", () => {
    const { arena, me, wait, lantern, carry } = yard();
    carry();
    const at = { x: 760, y: 520 };
    let warned = 0;
    for (let i = 0; i < 20 * RULES.tick && lantern()?.held === "me"; i++) {
      wait(1 / RULES.tick, at);
      for (const w of arena.raid.warnings)
        warned = Math.max(warned, w.at - w.startedAt!);
    }
    expect(lantern()?.held).toBeUndefined();
    expect(warned).toBeGreaterThanOrEqual(GLOOMSHADE.lunge.delay);
    expect(me.hp).toBeLessThan(CHARACTERS.voltkit.health);
    expect(lantern()).toMatchObject({ lasts: 5 });
    expect(lantern()!.outAt! - arena.time).toBeCloseTo(5, 1);
  });

  /** Knocked loose, and nobody picks it up. */
  const leave = (y: ReturnType<typeof yard>) => {
    for (let i = 0; i < 30 * RULES.tick && y.lantern()?.held === "me"; i++)
      y.wait(1 / RULES.tick, { x: 760, y: 520 });
    const away = { x: 1400, y: 300 };
    Object.assign(y.dusk, { x: 1300, y: 300 });
    return away;
  };

  it("loses the go when it burns out, and Duskveil has another", () => {
    const y = yard();
    const { arena, wait, lantern, carry } = y;
    carry();
    const away = leave(y);
    wait(4.5, away);
    expect(arena.raid.story!.tries).toBe(0);
    wait(0.7, away);
    expect(arena.raid.story).toMatchObject({
      holding: true,
      tries: 1,
      done: 0,
    });
    expect(arena.raid.message).toBe(STORY_LINES.c3Another);
    expect(lantern()).toBeUndefined();
    expect(arena.lit(760, 520)).toBe(false);
    // From the lantern, not from the four going out.
    wait(1.2, away);
    expect(arena.raid.decoys!.length).toBe(12);
    expect(arena.raid.warnings.some((w) => w.kind === "snuff")).toBe(false);
    wait(LIGHTS_ON.lit[1], away);
    expect(lantern()?.held).toBe("dusk");
    expect(arena.phase).toBe("playing");
  });

  it("is fetched by an ally and brought back to the player", () => {
    const y = yard();
    const { wait, lantern, carry, allies } = y;
    carry();
    const away = leave(y);
    expect(lantern()?.held).toBeUndefined();
    allies();
    // (Back in the player's hands, a swipe may well knock it loose again.)
    for (let i = 0; i < 8 * RULES.tick && lantern()?.held !== "me"; i++)
      wait(1 / RULES.tick, away);
    expect(lantern()?.held).toBe("me");
  });

  it("leaves the player in sight: no copy stands in front of them", () => {
    const y = yard();
    y.carry();
    // Who has it changes nothing: with Shadopus, the hunters are on Shadopus.
    for (const spot of [
      { x: 760, y: 520 },
      { x: 420, y: 420 },
    ])
      for (let i = 0; i < 8 * RULES.tick; i++) {
        y.wait(1 / RULES.tick, spot);
        if (i < 2 * RULES.tick) continue; // Time to make room at a new spot.
        const hides = y.arena.raid.decoys!.filter(
          (d) =>
            Math.abs(d.x - y.me.x) < 60 && d.y > y.me.y && d.y < y.me.y + 120,
        );
        expect(hides, `${i} ticks at ${spot.x}`).toEqual([]);
      }
  });

  it("lies in sight on the ground: no copy stands on it", () => {
    const y = yard();
    y.carry();
    const away = leave(y);
    y.wait(2.5, away);
    const { x, y: down } = y.lantern()!;
    for (const c of y.arena.raid.decoys!)
      expect(Math.hypot(c.x - x, c.y - down)).toBeGreaterThan(100);
  });

  it("burns longer on the ground after three lost goes", () => {
    const eased = lightsOnSetting(false, true);
    expect(eased.fallen).toBe(8);
    expect(eased.windup).toBeGreaterThan(lightsOnSetting(false, false).windup);
  });

  it("is harder in the Encore, never faster than the raid warns", () => {
    const encore = lightsOnSetting(true, false);
    expect(encore).toMatchObject({ copies: 16, fallen: 4 });
    expect(encore.windup).toBeGreaterThanOrEqual(GLOOMSHADE.lunge.delay);
  });
});

describe("the one with the shadow", () => {
  /** The lantern hung on its post, the player beside it. */
  const hung = (y: ReturnType<typeof yard>) => {
    y.carry();
    const spot = { x: y.post().x - 20, y: y.post().y + 40 };
    for (let i = 0; i < 60 * RULES.tick && !y.lantern()?.hung; i++) {
      y.alone();
      y.wait(1 / RULES.tick, spot);
      if (y.lantern()?.held === undefined) y.wait(1 / RULES.tick, y.lantern());
    }
    expect(y.lantern()?.hung).toBe(true);
    return spot;
  };

  it("is lit once the lantern comes near, and only it is a body with one", () => {
    const y = yard();
    y.carry();
    expect(y.arena.lit(y.boss.x, y.boss.y)).toBe(false);
    y.wait(0.1, { x: y.post().x, y: y.post().y + 60 });
    expect(y.arena.lit(y.boss.x, y.boss.y)).toBe(true);
  });

  it("wins after six seconds in the light, the copies gone into its shadow", () => {
    const y = yard();
    const spot = hung(y);
    y.wait(3, spot);
    expect(y.arena.raid.story!.done).toBeCloseTo(3, 0);
    expect(y.arena.raid.decoys!.length).toBeLessThan(12);
    y.wait(2.7, spot);
    expect(y.arena.raid.decoys).toEqual([]);
    y.wait(0.6, spot);
    expect(y.arena.raid.result).toBe("victory");
    expect(y.arena.raid.message).toBe(STORY_LINES.c3StepsIn);
  });

  it("counts only in the light", () => {
    const y = yard();
    const spot = hung(y);
    y.wait(1, spot);
    const { done } = y.arena.raid.story!;
    y.wait(3, { x: 800, y: 700 });
    expect(y.arena.raid.story!.done).toBeCloseTo(done!, 1);
  });

  it("starts the count again when the player hits it, and says so", () => {
    const y = yard();
    const spot = hung(y);
    y.wait(3, spot);
    y.arena.damage(y.boss, 10, "me", HIT);
    y.wait(0.1, spot);
    expect(y.arena.raid.story!.done).toBeLessThan(0.2);
    expect(y.arena.raid.message).toBe(STORY_LINES.c3RealOne);
    // The copies walking in turn back, and the others come out again.
    const few = y.arena.raid.decoys!.length;
    y.arena.damage(y.boss, 10, "me", HIT);
    y.wait(3 * LIGHTS_ON.back, { x: 800, y: 700 });
    expect(y.arena.raid.decoys!.length).toBeGreaterThan(few);
    expect(y.arena.raid.result).toBeNull();
  });

  it("doesn't for an ally's hit, or a burn left on it", () => {
    const y = yard();
    const spot = hung(y);
    y.wait(2, spot);
    y.arena.damage(y.boss, 10, "shado", CHARACTERS.shadopus.basic);
    y.wait(0.1, spot);
    y.arena.damage(y.boss, 10, "me");
    y.wait(0.1, spot);
    expect(y.arena.raid.story!.done).toBeGreaterThan(2);
  });
});

describe("a copy that is hit", () => {
  const swing = (y: ReturnType<typeof yard>, who: "me" | "shado") => {
    y.wait(1 / RULES.tick, { x: 760, y: 520 });
    const p = y.arena.players.find((q) => q.id === who)!;
    const copy = y.arena.raid.decoys![0];
    Object.assign(p, { x: copy.x + 60, y: copy.y });
    p.lastInput = { ...blankInput(), basic: true, aimX: copy.x, aimY: copy.y };
    y.arena.tick();
    p.lastInput = blankInput();
    return copy.id;
  };
  it("curses the player and spends the feat, as in the raid", () => {
    const y = yard();
    y.hold();
    y.wait(1.2);
    const id = swing(y, "me");
    expect(y.arena.raid.decoys!.some((d) => d.id === id)).toBe(false);
    expect(y.arena.raid.curses!.me.stacks).toBe(1);
    expect(y.arena.decoyHits).toBe(1);
  });
  it("is only batted away by an ally, and is back a moment later", () => {
    const y = yard();
    y.hold();
    y.wait(1.2);
    const id = swing(y, "shado");
    expect(y.arena.raid.decoys!.some((d) => d.id === id)).toBe(false);
    expect(y.arena.raid.curses!.shado).toBeUndefined();
    expect(y.arena.decoyHits).toBe(0);
    // (What it threw may bat another away on its way.)
    y.wait(3 * LIGHTS_ON.back, { x: 760, y: 520 });
    expect(y.arena.raid.decoys).toHaveLength(12);
  });
});

describe("the allies, before the phase", () => {
  it("never hit a copy while the player looks for the real one", () => {
    let split = 0;
    for (const seed of [1, 3, 10, 16]) {
      const y = yard({ seed });
      y.allies();
      y.arena.raid.phase = 2;
      for (let i = 0; i < 45 * RULES.tick; i++) {
        Object.assign(y.me, { x: 800, y: 780, hp: CHARACTERS.voltkit.health });
        y.arena.tick();
        if (y.arena.raid.decoys!.length) split++;
      }
      expect(y.arena.decoyHits, `seed ${seed}`).toBe(0);
    }
    expect(split).toBeGreaterThan(10 * RULES.tick);
  });

  // The second star: "Relight three lanterns yourself".
  it("leave a dark lantern to the player while another burns", () => {
    const relitWith = (burning: number) => {
      const y = yard({ seed: 3 });
      const relit = vi.spyOn(
        y.arena as unknown as { relight: () => void },
        "relight",
      );
      y.allies();
      y.arena.raid.lanterns!.forEach((l, i) => (l.lit = i < burning));
      y.wait(8, { x: 800, y: 760 });
      return relit.mock.calls.length;
    };
    expect(relitWith(2)).toBe(0);
    expect(relitWith(0)).toBeGreaterThan(0);
  });

  it("play their tricks on cue, each with its line", () => {
    const y = yard();
    const { arena, boss, dusk, shado, me } = y;
    y.allies();
    arena.raid.phase = 2;
    // The copies are out, and the real one drifts by a lit lantern.
    arena.raid.decoys = [
      { id: 901, x: 1040, y: 300 },
      { id: 902, x: 1040, y: 600 },
    ];
    Object.assign(boss, { x: 560, y: 300 });
    Object.assign(dusk, { x: 620, y: 480 });
    Object.assign(me, { x: 800, y: 780 });
    y.wait(0.2);
    expect(arena.raid.message).toBe(STORY_LINES.c3LanternUp);
    expect(arena.raid.revealUntil).toBeGreaterThan(arena.time);
    // Inkpurr winds up on Shadopus.
    Object.assign(shado, { x: 900, y: 600 });
    arena.raid.warnings.push({
      id: 903,
      kind: "curse",
      x: 900,
      y: 600,
      tx: 900,
      ty: 600,
      radius: 100,
      at: arena.time + 1,
      targetId: "shado",
    });
    y.wait(0.1);
    expect(arena.raid.message).toBe(STORY_LINES.c3Gone);
    expect(arena.has(shado, "stealth")).toBe(true);
  });
});
