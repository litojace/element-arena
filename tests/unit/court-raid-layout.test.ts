import { afterEach, describe, expect, it } from "vitest";
import {
  OBSTACLES,
  RULES,
  blocked,
  currentObstacles,
  useObstacles,
} from "@arena/shared";
import {
  RAID_BOSS_TRAITS,
  type RaidBossId,
} from "../../packages/shared/src/raid";
import { SPIRE_ZONES } from "../../packages/shared/src/spire";
import { createSpireArena } from "../../apps/server/src/spire";
import { RAID_BOSS_ARENA } from "../../apps/client/src/raid-arena-art";
import { WORLD } from "../../apps/client/src/world-art";
import { MODELED_RAID_RECT } from "../../apps/client/src/court-frame";
import {
  FIGHTS,
  openRoom,
  type Fight,
} from "../../scripts/court-blender/boss-places";
import {
  RAID_ARENAS,
  raidLayoutOf,
  type RaidLayout,
} from "../../scripts/court-blender/raid-layout";
import {
  SCREENS,
  raidSeen,
  withSpare,
} from "../../scripts/court-blender/camera-room";
import type { Spot, Window } from "../../scripts/court-blender/windows";
import { RaidCamera } from "../../apps/client/src/raid-camera";

/*
 * A raid arena as numbers for Blender (scripts/court-blender/raid-layout.ts;
 * docs/modeled-courts.md): held against the server's own rooms, so a model is
 * built on what a raid is really played on.
 */
afterEach(() => useObstacles(OBSTACLES));

type Live = ReturnType<typeof openRoom> & Record<string, any>;
const live = (...o: Parameters<typeof openRoom>) => openRoom(...o) as Live;
const at = (s: Spot) => `${s.x},${s.y}`;
const inside = ({ x, y }: Spot, [x0, x1, y0, y1]: Window, room = 0) =>
  x >= x0 - room && x <= x1 + room && y >= y0 - room && y <= y1 + room;

/** What a room has standing on its floor, by the reader's names for it. */
const LIVE_ZONES: Record<string, (room: Live) => readonly Spot[]> = {
  island: (room) => room.raid.islands!,
  lantern: (room) => room.raid.lanterns!,
  brazier: (room) => room.raid.braziers!,
  mirror: (room) => room.raid.mirrors!,
  "rune-pad": (room) => room.pads(),
  post: (room) => room.beamPosts(),
  skylight: (room) => room.relaySources(),
};
const KINDS: Record<RaidBossId, string[]> = {
  grumblecrag: [],
  tidewyrm: ["island"],
  gloomshade: ["lantern"],
  somnara: ["rune-pad"],
  prismatail: ["mirror", "skylight"],
  emberwing: ["brazier"],
  "storm-twins": ["post"],
};

it("reads the seven arenas the bosses are fought in", () => {
  expect(RAID_ARENAS).toHaveLength(7);
  for (const arena of RAID_ARENAS)
    expect(RAID_BOSS_ARENA[raidLayoutOf(arena).boss]).toBe(arena);
}, 60_000);

describe.each(RAID_ARENAS)("%s", (arena) => {
  let read: RaidLayout | undefined;
  const layout = () => (read ??= raidLayoutOf(arena));
  const zonesOf = (fight: Fight, kind: string) =>
    layout().fights[fight].zones.filter((z) => z.kind === kind);

  it.each(FIGHTS)("%s: its cover is what a tick collides with", (fight) => {
    const room = live(layout().boss, fight);
    room.phase = "playing";
    room.nextAttack = Infinity;
    room.tick(1 / 30);
    expect(currentObstacles()).toEqual(layout().cover);
    // And a step is stopped on the footprints, nowhere else.
    for (let x = 5; x < RULES.width; x += 10)
      for (let y = 5; y < RULES.height; y += 10)
        expect(blocked(x, y, 1), `${x},${y}`).toBe(
          layout().cover.some((o) =>
            inside({ x, y }, [o.x, o.x + o.w, o.y, o.y + o.h]),
          ),
        );
  });

  it.each(FIGHTS)("%s: every zone is where the room has it", (fight) => {
    const { boss } = layout();
    for (const kind of KINDS[boss]) {
      const found = new Set<string>();
      for (const trait of RAID_BOSS_TRAITS[boss]!)
        for (const chapter of [1, 2, 3]) {
          const room = live(boss, fight, trait);
          room.raid.phase = chapter;
          for (const spot of LIVE_ZONES[kind](room)) {
            const zone = zonesOf(fight, kind).find((z) => at(z) === at(spot));
            expect(zone, `${kind} at ${at(spot)}`).toBeDefined();
            found.add(at(spot));
            if ("radius" in spot)
              expect([zone!.r, zone!.most]).toContain(spot.radius);
          }
        }
      // None is made up, but for the skylights an Eclipse opens later.
      const read = zonesOf(fight, kind).map(at);
      expect(new Set(read).size).toBe(read.length);
      if (kind !== "skylight" || fight === "raid")
        expect([...found].sort()).toEqual([...read].sort());
    }
    const known = [...KINDS[boss], "whirlpool", "closing-ring", "boss-spot"];
    useObstacles(layout().cover);
    for (const z of layout().fights[fight].zones) {
      expect(known).toContain(z.kind);
      expect(blocked(z.x, z.y, 1) && z.kind !== "closing-ring").toBe(false);
    }
  });

  it.each(FIGHTS)(
    "%s: the boss starts and rests where it says",
    (fight) => {
      const { boss, fights } = layout(),
        { starts, rests, body } = fights[fight];
      const seen: Spot[] = [];
      // A longer watch, at another pace than the reader's.
      for (const trait of RAID_BOSS_TRAITS[boss]!)
        for (const chapter of [1, 3]) {
          const room = live(boss, fight, trait);
          const bosses = () => room.players.filter((p) => p.raidBoss);
          expect(bosses().map(at)).toEqual(starts.map(at));
          expect(room.hitRadius(bosses()[0])).toBe(body);
          room.phase = "playing";
          room.deadline = Infinity;
          room.started = true;
          room.raid.phase = chapter;
          for (let t = 0; t < 100; t += 0.05) {
            room.nextAttack = Infinity;
            for (const p of room.players) if (!p.raidBoss) p.hp = 1e4;
            room.tick(0.05);
            for (const { x, y } of bosses()) seen.push({ x, y });
          }
        }
      // A pace of its own turns a circle a few px wider or narrower.
      const out = seen.filter((s) => !inside(s, rests, 4));
      expect(out.slice(0, 3)).toEqual([]);
      // It uses all of that ground, not a corner of it.
      const [x0, x1, y0, y1] = rests;
      expect(Math.min(...seen.map((s) => s.x))).toBeLessThan(x0 + 25);
      expect(Math.max(...seen.map((s) => s.x))).toBeGreaterThan(x1 - 25);
      expect(Math.min(...seen.map((s) => s.y))).toBeLessThan(y0 + 25);
      expect(Math.max(...seen.map((s) => s.y))).toBeGreaterThan(y1 - 25);
    },
    60_000,
  );

  it("the Spire's boss floor is its Ascendant's fight", () => {
    const { boss, fights, raiders } = layout();
    const zone = Object.values(SPIRE_ZONES).find((z) => z.boss === boss)!;
    const top = zone.id * 10;
    const room = createSpireArena("TOP", zone.id) as unknown as Live;
    for (let i = 0; i < 4; i++) room.add(`p${i}`, `P${i}`, "voltkit");
    room.configureSpire({ startFloor: top, ceiling: top });
    room.start();
    expect(room.raid.spire).toMatchObject({ floor: top, kind: "boss" });
    const [bosses, party] = [true, false].map((is) =>
      room.players.filter((p) => !!p.raidBoss === is).map(at),
    );
    expect(bosses).toEqual(fights.ascendant.starts.map(at));
    expect(party).toEqual(raiders.map(at));
    expect(room.courtWalls()).toEqual(layout().cover);
  });

  it("its pictures lie where the game puts them", () => {
    const { windows, cover, strips } = layout();
    const { x, y, w, h } = MODELED_RAID_RECT;
    expect(windows.around).toEqual([x, x + w, y, y + h]);
    expect(Object.keys(windows)).toEqual([
      "court",
      "around",
      ...cover.map((_, i) => `cover-${i}`),
      ...cover.map((_, i) => `shade-${i}`),
      ...[...new Set(strips?.pieces.map(({ part }) => part))].sort(),
    ]);
  });
});

it("nothing a raid's camera shows is past what the reader says it sees", () => {
  const seen = raidSeen();
  for (const [w, h] of SCREENS)
    for (let i = 0; i < 40; i++) {
      // Spots spread over the court, the raider's apart from the boss's.
      const spot = (k: number) => ({
        x: (i * 397 * k) % RULES.width,
        y: (i * 211 * k) % RULES.height,
      });
      const view = new RaidCamera().update(
        ...([w, h, 20 + i, i % 2 === 0] as const),
        { ...spot(1), vx: 400, vy: -400 },
        spot(3),
        "room:1",
        16,
        false,
        { left: 150, right: 280 },
      );
      const half = { x: w / view.zoomX / 2, y: h / view.zoomY / 2 };
      expect(inside({ x: view.x - half.x, y: view.y - half.y }, seen)).toBe(
        true,
      );
      expect(inside({ x: view.x + half.x, y: view.y + half.y }, seen)).toBe(
        true,
      );
    }
  // A modeled one has room to spare above it, for the same memory.
  const { x, y, w, h } = MODELED_RAID_RECT;
  expect([w, h]).toEqual([WORLD.width, WORLD.height]);
  expect(-y).toBeGreaterThanOrEqual(withSpare(-seen[2]));
  expect([seen[0] >= x, seen[1] <= x + w, seen[3] <= y + h]).toEqual([
    true,
    true,
    true,
  ]);
  // Today's painted world holds all of it.
  expect(seen[0]).toBeGreaterThanOrEqual(WORLD.x);
  expect(seen[1]).toBeLessThanOrEqual(WORLD.x + WORLD.width);
  expect(seen[2]).toBeGreaterThanOrEqual(WORLD.y);
  expect(seen[3]).toBeLessThanOrEqual(WORLD.y + WORLD.height);
});
