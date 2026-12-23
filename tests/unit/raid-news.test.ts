import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  blankInput,
  type CharacterId,
} from "../../packages/shared/src/index";
import {
  STORY_LINES,
  STORY_LINE_SECONDS,
} from "../../packages/shared/src/story/lines";
import type { RaidWarning } from "../../packages/shared/src/raid";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import { createRaidArena } from "../../apps/server/src/raid-bosses";

// A story line said in a raid stays up while it is read: news ("X rams
// Cragmuff into a pillar!") doesn't take its place, a warning still does
// (apps/server/src/raid-news.ts).

/** A raid with these champions, fighting, with no attacks of its own. */
const fight = (boss: RaidBossId, ...characters: CharacterId[]) => {
  const a = createRaidArena("NEWS", boss);
  characters.forEach((c, i) => a.add(`p${i}`, `Player ${i}`, c));
  a.configure(1);
  a.start();
  a.phase = "playing";
  a.deadline = 480;
  Object.assign(a, { nextAttack: Infinity, started: true });
  for (const p of a.heroes()) p.lastInput = blankInput();
  return a;
};
type Fight = ReturnType<typeof fight>;
const run = (a: Fight, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 30) a.tick(1 / 30);
};
/** Astrabun's last pound, the one that stuns: news in Cragmuff's raid. */
const pound = (a: Fight) => {
  const mochi = CHARACTERS.astrabun.skills.find((s) => s.id === "mochi-pound")!;
  a.damage(a.boss()!, 1, a.heroes()[0].id, {
    ...mochi,
    status: { type: "stun", duration: 1 },
  });
};
const POUND_NEWS = "Player 0's Mochi Pound rattles Cragmuff!";
const LINE = STORY_LINES.meteorShare;

describe("news in a raid's callout row", () => {
  it("leaves a story line said in the same step", () => {
    const a = fight("grumblecrag", "astrabun");
    run(a, 1);
    a.raid.message = LINE;
    pound(a);
    expect(a.raid.message).toBe(LINE);
  });

  it("leaves a story line said a second before", () => {
    const a = fight("grumblecrag", "astrabun");
    a.raid.message = LINE;
    run(a, 1);
    pound(a);
    expect(a.raid.message).toBe(LINE);
  });

  it("is told once the story line has been read", () => {
    const a = fight("grumblecrag", "astrabun");
    a.raid.message = LINE;
    run(a, STORY_LINE_SECONDS + 0.1);
    pound(a);
    expect(a.raid.message).toBe(POUND_NEWS);
  });

  it("gives each new story line its own time", () => {
    const a = fight("grumblecrag", "astrabun");
    a.raid.message = LINE;
    run(a, STORY_LINE_SECONDS - 0.5);
    a.raid.message = STORY_LINES.wombolderRams;
    run(a, 1);
    pound(a);
    expect(a.raid.message).toBe(STORY_LINES.wombolderRams);
  });

  it("replaces any other message at once, as an ordinary raid always has", () => {
    const a = fight("grumblecrag", "astrabun");
    a.raid.message = "It turns — the charge comes back!";
    pound(a);
    expect(a.raid.message).toBe(POUND_NEWS);
  });

  it("holds for every Keeper, not only Cragmuff", () => {
    const a = fight("emberwing", "astrabun");
    const boss = a.boss()!;
    const moon = CHARACTERS.astrabun.skills.find((s) => s.id === "full-moon")!;
    const crash = () => {
      a.raid.airborne = true;
      a.damage(boss, 1, a.heroes()[0].id, moon);
    };
    a.raid.message = LINE;
    crash();
    expect(a.raid.message).toBe(LINE);
    a.raid.message = "";
    crash();
    expect(a.raid.message).toMatch(/^Full Moon crashes into Lumiwick!/);
  });
});

it("lets a warning players must act on replace a story line at once", () => {
  const a = fight("grumblecrag", "astrabun");
  a.raid.message = LINE;
  a.raid.stagger = 100;
  run(a, 0.1);
  expect(a.raid.message).toMatch(/^STAGGER! Core exposed/);
});

it("keeps the meteor's line when the meteor lands shared", () => {
  const a = fight("grumblecrag", "astrabun", "terradon");
  const boss = a.boss()!;
  for (const p of a.heroes()) Object.assign(p, { x: 400, y: 450 });
  a.raid.warnings = [
    {
      ...{ id: "meteor", kind: "share", casterId: boss.id },
      ...{ targetId: a.heroes()[0].id, x: 400, y: 450, tx: 400, ty: 450 },
      ...{ radius: 200, startedAt: a.time, at: a.time + 1 },
    } as unknown as RaidWarning,
  ];
  a.raid.message = LINE;
  run(a, 1.2);
  expect(a.raid.warnings).toEqual([]);
  expect(a.raid.message).toBe(LINE);
});
