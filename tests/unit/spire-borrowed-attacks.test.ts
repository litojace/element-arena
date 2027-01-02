/**
 * An elite floor's captain borrows one attack from its zone's boss, who is not
 * there. The bosses' redrawn attacks are drawn from the boss: when they came,
 * the version 1 drawings they stand in for went from these floors too, with
 * nothing in their place (floor 65's marks and pad, floor 15's bubbles).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";

const drawn = vi.hoisted(() => [] as string[]);
/** Takes any call, writes it down and gives itself back. */
const pen = vi.hoisted(() => (name: string) => {
  const it: object = new Proxy(
    { depth: 1, scene: {} },
    {
      get: (own, key) =>
        key in own
          ? own[key as keyof typeof own]
          : (...rest: unknown[]) => {
              drawn.push(`${name}.${String(key)}(${JSON.stringify(rest)})`);
              return it;
            },
    },
  );
  return it;
});
vi.mock("../../apps/client/src/raid-piece-stage", async (original) => ({
  ...(await original<object>()),
  pieceAtlas: () => "atlas",
  stageOn: (_g: unknown, name: string) =>
    Object.assign(Object.create(pen(name)), { lines: pen(`${name}.lines`) }),
}));
vi.mock("../../apps/client/src/fx-engine", async (original) => ({
  ...(await original<object>()),
  fxFor: () => Object.assign(Object.create(pen("fx")), { density: 1 }),
}));
vi.mock("../../apps/client/src/raid-map-atlas", async (original) => ({
  ...(await original<object>()),
  madeAtlas: () => ({}),
  mapAtlas: () => ({}),
  beginMapFrame: () => ({
    under: pen("under"),
    over: pen("over"),
    top: pen("top"),
    lines: pen("map.lines"),
  }),
}));
const { useBossSkills, drawnAnew, bossSkillsOf } =
  await import("../../apps/client/src/boss-skills/switch");
const { drawRaidArena } = await import("../../apps/client/src/raid-ui");
const { createSpireArena } = await import("../../apps/server/src/spire");
const { spireEliteFloor, SPIRE_FLOORS, SPIRE_ELITE_MECHANICS, SPIRE_ZONES } =
  await import("../../packages/shared/src/spire");

const ZONES = [1, 2, 3, 4, 5, 6, 7];
const STEP = 1 / 15;
/**
 * The climb's seed, which the arena draws through Web Crypto: with this one
 * every zone's captain casts. Drawn at random, about one climb in 2,000 on
 * zone 6 has no Dive Bomb in its 40 seconds (3380774700 is one): the captain
 * pins the two heroes, who never move, in a corner.
 */
const CLIMB_SEED = 12345;
/** Zone `zone`'s elite floor, every frame until its captain's attack is over. */
function fight(zone: number): Snapshot[] {
  vi.spyOn(crypto, "getRandomValues").mockImplementation(((
    buffer: Uint32Array,
  ) => buffer.fill(CLIMB_SEED)) as never);
  const floor = spireEliteFloor(zone)!,
    { attack } = SPIRE_ELITE_MECHANICS[SPIRE_FLOORS[floor].elite!.mechanic],
    a = createSpireArena("ELITE" + zone, zone);
  a.add("p0", "P0", "voltkit");
  a.add("p1", "P1", "pyranda");
  a.configureSpire({ startFloor: floor, ceiling: floor });
  a.start();
  for (const p of a.heroes()) a.acknowledgeInstructions(p.id);
  const frames: Snapshot[] = [];
  let castAt = Infinity;
  for (let t = 0; t < 40 && t < castAt + 4; t += STEP) {
    for (const p of a.heroes()) p.hp = 9999;
    a.tick(STEP);
    const s = structuredClone(a.snapshot());
    if (s.raid!.warnings.some((w) => w.kind === attack))
      castAt = Math.min(castAt, t);
    if (castAt < Infinity) frames.push(s);
  }
  return frames;
}
/** Every call the court's drawing makes over these frames. */
function drawing(frames: Snapshot[]) {
  drawn.length = 0;
  const g = pen("g");
  for (const s of frames)
    drawRaidArena(g as Parameters<typeof drawRaidArena>[0], s, true, s.time);
  return drawn.slice();
}
afterEach(() => {
  vi.restoreAllMocks();
  for (const { boss } of Object.values(SPIRE_ZONES)) useBossSkills(boss, true);
});

describe("an attack a Spire captain borrows", () => {
  it.each(ZONES)(
    "is drawn whole in zone %i, whoever draws the boss's",
    (zone) => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      const frames = fight(zone),
        { boss } = frames[0].raid!;
      expect(bossSkillsOf(boss)).toBe(true);
      expect(frames[0].players.some((p) => p.raidBoss)).toBe(false);
      const now = drawing(frames);
      useBossSkills(boss, false);
      const before = drawing(frames);
      expect(before.length).toBeGreaterThan(frames.length);
      expect(now).toEqual(before);
    },
  );

  it("is seen on the two floors where it is not a warning: bubbles and Polarity", () => {
    const bubbles = fight(2).filter((s) => s.raid!.bubbles?.length);
    expect(bubbles.length).toBeGreaterThan(0);
    for (const s of bubbles) {
      const [b] = s.raid!.bubbles!;
      expect(
        drawing([s]).some((call) => call.includes(`[${b.x},${b.y},`)),
      ).toBe(true);
    }
    const marked = fight(7).filter((s) => s.raid!.polarities?.length);
    expect(marked.length).toBeGreaterThan(0);
    for (const s of marked)
      expect(
        drawing([s]).filter((call) => call.includes('"markBase"')),
      ).toHaveLength(s.raid!.polarities!.length);
  });

  it("is drawn anew only where the boss is", () => {
    for (const kind of ["wave", "elite"] as const)
      expect(drawnAnew({ boss: "tidewyrm", spire: { kind } as never })).toBe(
        false,
      );
    expect(
      drawnAnew({ boss: "tidewyrm", spire: { kind: "boss" } as never }),
    ).toBe(true);
    expect(drawnAnew({ boss: "tidewyrm" })).toBe(true);
    useBossSkills("tidewyrm", false);
    expect(drawnAnew({ boss: "tidewyrm" })).toBe(false);
  });
});
