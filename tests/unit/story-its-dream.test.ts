// Chapter 4's Keeper stage (apps/server/src/story/keepers/snoozaku*.ts;
// docs/story/chapter-4.md on claude/story-design, section 8): the player is
// always the Dreamer, their allies' wrong steps never count, and the phase,
// "Its Dream", can be lost, starts again with a new dream, waits for every
// ally on each rune, and ends on the mochi.
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  FIGHTER_IDS,
  type Fighter,
} from "../../packages/shared/src/index";
import {
  DREAM_RUNES,
  RAID_ENRAGE,
  SOMNARA,
} from "../../packages/shared/src/raid";
import { ITS_DREAM } from "../../packages/shared/src/story/its-dream";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { SomnaraArena } from "../../apps/server/src/raid-somnara";
import { NIGHTMARES } from "../../apps/server/src/story/keepers/snoozaku-dream";
import { openStage } from "../helpers/story-room";

const TICK = 1 / 30;
const padOf = (rune: string) => SOMNARA.pads.find((p) => p.rune === rune)!;
/** Off every pad and off the mortar. */
const NOWHERE = { x: 800, y: 700 };

/** T8's room, everyone standing where the test puts them; no boss attacks. */
function stage(encore = false) {
  const { arena, me, run, stand } = openStage(
    {
      id: "c9-t8",
      kind: "keeper",
      place: { raid: "somnara" },
      foes: [],
      allies: ["astrabun", "mystowl"],
      goals: [
        { kind: "clear" },
        { kind: "pillars", times: 6 },
        { kind: "keeper-feat" },
      ],
    },
    { encore },
  );
  const room = arena as unknown as SomnaraArena;
  const allies = run.allyIds.map((id) =>
    room.players.find((p) => p.id === id)!,
  );
  const heroes = [me, ...allies];
  const put = (p: Fighter, at: { x: number; y: number }) =>
    Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0 });
  /** A moment with everyone at a place, and nothing to hurt them. */
  const wait = (seconds: number, at = NOWHERE) => {
    for (let t = 0; t < seconds && room.phase === "playing"; t += TICK) {
      stand();
      for (const p of heroes) {
        put(p, at);
        p.hp = Math.max(p.hp, 60);
        p.statuses = [];
      }
      room.raid.drowsy = {};
      room.tick(TICK);
    }
  };
  const hold = () => {
    const boss = room.boss()!;
    room.raid.phase = 3;
    boss.hp = room.raid.maxHp * ITS_DREAM.at;
    for (const p of heroes) put(p, NOWHERE);
    stand();
    room.tick(TICK);
    expect(room.raid.story?.holding).toBe(true);
  };
  /** The dream's runes in the order to step them. */
  const runes = () => {
    const view = room.dreamFor(me.id)!;
    return view.backwards ? [...view.runes].reverse() : view.runes;
  };
  return { room, me, allies, heroes, put, wait, hold, runes, stand };
}

describe("Snoozaku's fight in a story stage", () => {
  it("dreams only for the player, who alone reads it", () => {
    const { room, me, allies } = stage();
    for (let i = 0; i < 12; i++) {
      room["beginDream"]();
      expect(room.raid.dream?.dreamerId).toBe(me.id);
    }
    expect(room.dreamFor(me.id)?.full).toBe(true);
    for (const ally of allies) expect(room.dreamFor(ally.id)).toBeUndefined();
  });

  it("dreams no more while the player is down", () => {
    const { room, me } = stage();
    room["beginDream"]();
    me.hp = 0;
    room["beginDream"]();
    expect(room.raid.dream).toBeUndefined();
  });

  it("counts an ally's right step and never a wrong one; the player's is", () => {
    const { room, me, allies, runes } = stage();
    room["beginDream"]();
    room["nextStepAt"] = 0;
    const [right] = runes();
    const wrong = DREAM_RUNES.find((r) => r !== right)!;
    room["enterPad"](allies[0].id, padOf(wrong), wrong);
    expect(room.raid.dreamMistakes).toBe(0);
    room["enterPad"](allies[0].id, padOf(right), right);
    expect(room.raid.dream?.step).toBe(1);
    room["nextStepAt"] = 0;
    const next = DREAM_RUNES.find((r) => r !== runes()[1])!;
    room["enterPad"](me.id, padOf(next), next);
    expect(room.raid.dreamMistakes).toBe(1);
  });

  it("never takes a full-health fighter down in one hit, its Encore's last rage included", () => {
    const { room, me } = stage(true);
    room.raid.enrage = RAID_ENRAGE.steps;
    me.hp = 10_000;
    const { tail, stars, lullaby, sequence } = SOMNARA;
    const hardest = Math.max(
      tail.damage,
      stars.damage,
      lullaby.damage,
      sequence.nightmare,
    );
    room.damage(me, hardest, room.boss()!.id);
    const taken = 10_000 - me.hp;
    expect(taken).toBeGreaterThan(hardest);
    expect(taken).toBeLessThan(
      Math.min(...FIGHTER_IDS.map((id) => CHARACTERS[id].health)),
    );
  });

  it("leaves the raid outside the story as it was", () => {
    const room = createRaidArena("RAID", "somnara") as SomnaraArena;
    room.add("a", "Ana", "voltkit");
    room.add("b", "Sol", "sunbara");
    room.start();
    room.phase = "playing";
    const dreamers = new Set<string>();
    for (let i = 0; i < 8; i++) {
      room["beginDream"]();
      dreamers.add(room.raid.dream!.dreamerId);
    }
    expect([...dreamers].sort()).toEqual(["a", "b"]);
    room["nextStepAt"] = 0;
    const wrong = DREAM_RUNES.find((r) => r !== room["sequence"][0])!;
    room["enterPad"]("b", padOf(wrong), wrong);
    expect(room.raid.dreamMistakes).toBe(1);
  });
});

describe("Its Dream", () => {
  it("shows the player three runes and the mochi, and nobody else", () => {
    const { room, me, allies, hold } = stage();
    hold();
    expect(room.raid.message).toBe(STORY_LINES.c4TooMany);
    expect(room.dreamFor(me.id)).toMatchObject({
      mochi: true,
      full: true,
      backwards: false,
    });
    expect(room.dreamFor(me.id)!.runes).toHaveLength(ITS_DREAM.runes);
    for (const ally of allies) expect(room.dreamFor(ally.id)).toBeUndefined();
    expect(room.raid.dream).toMatchObject({ length: 4, step: 0 });
    // The sequence is never in what everyone's screen is sent.
    expect(JSON.stringify(room.raid.dream)).not.toMatch(
      new RegExp(`"(${DREAM_RUNES.join("|")})"`),
    );
  });

  it("lights a rune only once every ally has stood on it too", () => {
    const { room, me, allies, put, hold, runes, stand } = stage();
    hold();
    const pad = padOf(runes()[0]);
    const tick = () => (stand(), room.tick(TICK));
    put(me, pad);
    tick();
    expect(room.raid.dream).toMatchObject({ step: 0, stood: [me.id] });
    put(allies[0], pad);
    tick();
    expect(room.raid.dream?.step).toBe(0);
    // They needn't stand there together.
    put(allies[0], NOWHERE);
    put(allies[1], pad);
    tick();
    expect(room.raid.dream).toMatchObject({ step: 1, stood: [] });
    expect(room.raid.story?.done).toBe(1);
    expect(room.raid.contributions![me.id].pillars).toBe(1);
  });

  it("lets the player go ahead to the next right pad while the allies cross", () => {
    const { room, me, put, wait, hold, runes, stand } = stage();
    hold();
    const [first, second] = runes();
    put(me, padOf(first));
    stand();
    room.tick(TICK);
    for (let i = 0; i < 20; i++) {
      put(me, padOf(second));
      stand();
      room.tick(TICK);
    }
    expect(room.raid.story).toMatchObject({ tries: 0, done: 0 });
    wait(TICK, padOf(first));
    expect(room.raid.dream?.step).toBe(1);
  });

  it("folds on the player's wrong rune, and starts again with a new dream", () => {
    const { room, wait, hold, runes } = stage();
    hold();
    const before = room.raid.dream!.id;
    wait(TICK * 2, padOf(runes()[0]));
    expect(room.raid.dream?.step).toBe(1);
    const wrong = DREAM_RUNES.find(
      (r) => r !== runes()[1] && r !== runes()[0],
    )!;
    wait(0.5, padOf(wrong));
    expect(room.raid.message).toBe(STORY_LINES.c4Again);
    expect(room.raid.dream).toBeUndefined();
    expect(room.raid.story).toMatchObject({ holding: true, tries: 1 });
    // The third star counts the phase's misses too.
    expect(room.raid.dreamMistakes).toBe(1);
    wait(2);
    expect(room.raid.dream).toMatchObject({ step: 0, length: 4 });
    expect(room.raid.dream!.id).not.toBe(before);
    expect(room.raid.story?.done).toBe(0);
  });

  it("forgives an ally's wrong rune and a pad the player only brushes", () => {
    const { room, me, allies, put, hold, runes, stand } = stage();
    hold();
    const wrong = padOf(DREAM_RUNES.find((r) => r !== runes()[0])!);
    for (let i = 0; i < 30; i++) {
      put(allies[0], wrong);
      put(me, i === 3 ? wrong : NOWHERE);
      stand();
      room.tick(TICK);
    }
    expect(room.raid.story?.tries).toBe(0);
  });

  it("folds when the moon goes dark, and after three misses is slower, its nightmares one at a time", () => {
    const { room, wait, hold } = stage();
    hold();
    const lasts = () => room.raid.dream!.until - room.raid.dream!.startedAt;
    expect(lasts()).toBeCloseTo(ITS_DREAM.moon.trail);
    for (let go = 0; go < 3; go++) wait(ITS_DREAM.moon.trail + 2);
    expect(room.raid.story).toMatchObject({ tries: 3, eased: true });
    expect(lasts()).toBeCloseTo(ITS_DREAM.moon.eased);
    let most = 0;
    for (let i = 0; i < 20; i++) {
      wait(1);
      const up = room.players.filter((p) => p.echo && p.hp > 0).length;
      most = Math.max(most, up);
    }
    expect(most).toBe(1);
  });

  it("keeps the story's line on the bar when a Lullaby Ring puts someone to sleep", () => {
    const { room, me, put, hold, stand } = stage();
    hold();
    // A ring on its way out from beside them, and one more note to sleep.
    const from = { x: NOWHERE.x - 200, y: NOWHERE.y };
    room.raid.dreamRings = [
      { id: 9001, ...from, radius: 0, startedAt: room.time },
    ];
    room["addDrowsy"](me);
    room["addDrowsy"](me);
    // (An ally may tap them awake again at once.)
    let slept = false;
    for (let i = 0; i < 30; i++) {
      put(me, NOWHERE);
      stand();
      room.tick(TICK);
      slept ||= (room.raid.drowsy?.[me.id]?.sleepUntil ?? 0) > room.time;
      expect(room.raid.message).toBe(STORY_LINES.c4TooMany);
    }
    expect(slept).toBe(true);
  });

  it("sends three nightmares, one more every ten seconds, five at most, and takes the beaten ones away", () => {
    const { room, wait, hold } = stage();
    hold();
    const echoes = () => room.players.filter((p) => p.echo);
    wait(NIGHTMARES.after + 0.3);
    expect(echoes()).toHaveLength(3);
    wait(10);
    expect(echoes()).toHaveLength(4);
    wait(17);
    expect(echoes()).toHaveLength(5);
    for (const e of echoes()) e.hp = 0;
    wait(1.2);
    expect(echoes().every((e) => e.hp > 0)).toBe(true);
  });

  it("clears a folded dream's nightmares before the next one", () => {
    const { room, wait, hold, runes } = stage();
    hold();
    const echoes = () => room.players.filter((p) => p.echo);
    wait(NIGHTMARES.after + 0.3);
    expect(echoes()).toHaveLength(3);
    const folded = room.raid.dream!.id;
    wait(0.5, padOf(DREAM_RUNES.find((r) => r !== runes()[0])!));
    expect(room.raid.dream).toBeUndefined();
    while (!room.raid.dream) wait(TICK);
    expect(room.raid.dream.id).not.toBe(folded);
    expect(echoes()).toEqual([]);
  });

  it("sends two in three nightmares after the allies, and the third after anyone", () => {
    const { room, me, allies, wait, hold } = stage();
    hold();
    wait(NIGHTMARES.after + 0.3);
    const [a, b, c] = room.players.filter((p) => p.echo);
    for (const by of [a, b]) {
      expect(room.botTargetWeight(me, by)).toBe(0);
      expect(room.botTargetWeight(allies[0], by)).toBe(1);
    }
    expect(room.botTargetWeight(me, c)).toBe(1);
  });

  it("ends on the mochi, not on a pad: Snoozaku wakes up, unhurt", () => {
    const { room, wait, hold, runes } = stage();
    hold();
    const left = room.boss()!.hp;
    for (const rune of [...runes()]) wait(TICK * 2, padOf(rune));
    expect(room.raid.story).toMatchObject({ done: 3, of: 4 });
    // No pad has the last step: every one of them would be wrong, so wait off them.
    wait(1);
    expect(room.phase).toBe("playing");
    wait(TICK * 2, ITS_DREAM.mortar);
    expect(room.raid.story?.done).toBe(4);
    expect(room.raid.message).toBe(STORY_LINES.c4WakesUp);
    expect(room.players.some((p) => p.echo && p.hp > 0)).toBe(false);
    wait(ITS_DREAM.wakes + 0.2);
    expect(room.raid.result).toBe("victory");
    expect(room.raid.message).toBe(STORY_LINES.c4WakesUp);
    expect(room.boss()!.hp).toBe(left);
    expect(room.feat()).toBe(true);
  });

  it("reads backwards in the Encore, under a quicker moon", () => {
    const { room, me, hold, wait, runes } = stage(true);
    hold();
    const { until, startedAt } = room.raid.dream!;
    expect(until - startedAt).toBeCloseTo(ITS_DREAM.moon.encore);
    expect(room.dreamFor(me.id)).toMatchObject({ backwards: true });
    wait(TICK * 2, padOf(runes()[0]));
    expect(room.raid.dream?.step).toBe(1);
  });
});
