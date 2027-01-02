import { readFileSync } from "node:fs";
import type Phaser from "phaser";
import { describe, expect, it, vi } from "vitest";
import { ARENAS, RULES } from "@arena/shared";
import { isCourt } from "../../apps/client/src/arena-courts";
import { MODELED_ARENAS } from "../../apps/client/src/courts/modeled-raid";
import {
  GROUND_STALL_MS,
  GroundTextures,
  groundBudget,
} from "../../apps/client/src/court-paint/ground-textures";
import {
  floorIdOf,
  isRaidArtwork,
  paintJob,
  paintJobDensity,
  paintJobKey,
  paintJobSize,
  summitFrom,
  worldRound,
  type PaintJob,
  type ShownGround,
} from "../../apps/client/src/court-paint/jobs";
import {
  SPIRE_LAGOON_SUMMIT_FLOOR,
  SPIRE_SUMMIT_FLOOR,
  spireSummitArt,
  spireSummitFloorId,
} from "../../apps/client/src/spire-court-rig";
import { isIllustratedRaidFloor } from "../../apps/client/src/raid-arena-art";
import { recordingContext } from "./canvas-recorder";

/*
 * A match's ground is painted across frames (court-paint/,
 * docs/match-preload.md "The court is painted across frames"): the first
 * show of a court used to paint and upload its floor and the pieces round
 * it in one frame on the page (3.6 s frozen at a 4x CPU throttle, #1391).
 */
describe("the pictures a ground shows", () => {
  const ground = (on: Partial<ShownGround>): ShownGround => ({
    arena: "classic",
    raid: false,
    courtRaid: false,
    laid: "",
    spire: false,
    ...on,
  });
  const of = (on: Partial<ShownGround>) => [
    floorIdOf(ground(on)),
    worldRound(ground(on)),
  ];
  it("are a duel court's own floor, as laid out, and no world", () => {
    expect(of({ laid: "classic-2" })).toEqual(["court-classic-2", undefined]);
  });
  it("are the Coliseum's in a raid on a duel court", () => {
    expect(of({ raid: true, courtRaid: true })).toEqual([
      "raid-coliseum",
      { kind: "raid-world", world: "raid-coliseum" },
    ]);
  });
  it("are the raid's own arena's elsewhere", () => {
    expect(of({ arena: "lagoon", raid: true })).toEqual([
      "lagoon",
      { kind: "raid-world", world: "lagoon" },
    ]);
  });
  it("are the Spire's floors, under its own sky", () => {
    const wave = { zone: 2, floor: 11, kind: "wave" } as const;
    expect(of({ raid: true, spire: true, spireCourt: wave })).toEqual([
      "spire-z2",
      undefined,
    ]);
    expect(of({ arena: "lagoon", raid: true, spire: true })).toEqual([
      SPIRE_LAGOON_SUMMIT_FLOOR,
      undefined,
    ]);
    expect(of({ raid: true, courtRaid: true, spire: true })).toEqual([
      SPIRE_SUMMIT_FLOOR,
      undefined,
    ]);
  });
  it("are a story court's, floor and world", () => {
    const roots = { zone: 1, floor: 1, kind: "wave", look: "roots" } as const;
    expect(of({ raid: true, spire: true, spireCourt: roots })).toEqual([
      "story-roots",
      { kind: "story-world", court: "roots" },
    ]);
  });
});

describe("court-paint jobs", () => {
  it("keep the texture keys and sizes the scene and tests have always used", () => {
    const at = (job: PaintJob) => ({
      key: paintJobKey(job),
      ...paintJobSize(job),
      density: paintJobDensity(job),
    });
    expect(at({ kind: "floor", id: "court-classic", bake: 2 })).toEqual({
      key: "arena-floor-court-classic",
      width: 3200,
      height: 1800,
      density: 2,
    });
    expect(at({ kind: "stands", court: "classic", bake: 1.5 })).toEqual({
      key: "court-stands-classic",
      width: 2400,
      height: 144,
      density: 1.5,
    });
    expect(at({ kind: "apron", court: "classic", bake: 1 })).toEqual({
      key: "court-apron-classic",
      width: 1600,
      height: 96,
      density: 1,
    });
    expect(at({ kind: "beyond", court: "classic" })).toEqual({
      key: "court-beyond-classic",
      width: 1600,
      height: 192,
      density: 1,
    });
    expect(at({ kind: "surround", court: "classic" })).toEqual({
      key: "court-surround-classic",
      width: 1600,
      height: 1042,
      density: 0.5,
    });
    expect(at({ kind: "raid-world", world: "lagoon" })).toMatchObject({
      key: "raid-world-lagoon",
      width: 1620,
      height: 810,
    });
    expect(
      at({
        kind: "block",
        court: "classic",
        layoutKey: "classic",
        index: 3,
        foot: { x: 100, y: 100, w: 80, h: 80 },
        shifting: false,
        bake: 2,
      }),
    ).toEqual({
      key: "court-block-classic-3",
      width: 216,
      height: 216,
      density: 2,
    });
  });

  it("are a court's own picture on every arena there is", () => {
    for (const id of Object.keys(ARENAS))
      expect(isCourt(id) || isIllustratedRaidFloor(id), id).toBe(true);
  });

  it("stay plain, and say so, on an arena this app doesn't know", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const log: string[] = [];
    paintJob(recordingContext(log), { kind: "floor", id: "moonbase", bake: 1 });
    expect(log).toEqual([
      "scale(1,1)",
      expect.stringMatching(/^fillStyle=#/),
      `fillRect(0,0,${RULES.width},${RULES.height})`,
    ]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"moonbase"'));
    warn.mockRestore();
  });

  it("carry a raid's artwork by name", () => {
    // Only raid pictures carry their artwork's name (the tests read it).
    expect(isRaidArtwork("lagoon")).toBe(true);
    expect(isRaidArtwork("spire-summit")).toBe(true);
    expect(isRaidArtwork("court-classic")).toBe(false);
    expect(isRaidArtwork("spire-z1")).toBe(false);
  });

  it("the battle scene paints no ground itself", () => {
    // Its ground goes through the jobs (court-paint/), one picture a frame:
    // a painter called straight from the scene would freeze a frame again.
    const scene = readFileSync("apps/client/src/battle/arena-scene.ts", "utf8");
    for (const painter of [
      "paintCourtFloor",
      "paintCourtStands",
      "paintCourtApron",
      "paintCourtBeyond",
      "paintCourtSurround",
      "paintCourtBlock",
      "paintIllustratedRaidFloor",
      "paintSpireFloorId",
      "paintRaidWorld",
    ])
      expect(scene, painter).not.toContain(painter);
  });

  it("give a frame a long task's threshold, or half of a slow frame", () => {
    // A quick device, and a phone at a quarter of the CPU: 50 to 60 ms.
    expect(groundBudget(0)).toBe(50);
    expect(groundBudget(16)).toBe(50);
    expect(groundBudget(120)).toBe(60);
    // CI's software renderer, a frame a second: half of it, never more.
    expect(groundBudget(1000)).toBe(500);
    expect(groundBudget(5000)).toBe(500);
  });
});

/*
 * The loading screen's safety net: a ground that stops moving (no frame
 * comes, a picture never finishes) lets "I'm ready" go after a few seconds,
 * with a warning naming the ground and the boss, never "Loading the arena"
 * for good (the LEAD's ask on #1395, after a 20 s hold seen on CI).
 */
describe("a ground that stops moving", () => {
  const floor: PaintJob = { kind: "floor", id: "lagoon", bake: 1 };
  const world: PaintJob = { kind: "raid-world", world: "lagoon" };
  /** The textures there are, by key. */
  const made = new Set<string>();
  const setUp = () => {
    made.clear();
    let now = 1000;
    const textures = {
      exists: (key: string) => made.has(key),
    } as unknown as Phaser.Textures.TextureManager;
    const pending = new Set<string>();
    const ground = new GroundTextures(textures, new Map(), pending, () => now);
    return { ground, pending, tick: (ms: number) => (now += ms) };
  };

  it("lets the loading screen go once nothing moved for GROUND_STALL_MS, and says so once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { ground, pending, tick } = setUp();
      // The briefing asks first (arenaLoading), then the frame asks for the pictures.
      expect(ground.stalled("lagoon:raid")).toBe(false);
      expect(ground.ready([floor, world])).toBe(false);
      expect(pending.size).toBe(2);
      tick(GROUND_STALL_MS - 1);
      expect(ground.stalled("lagoon:raid", " (raid boss tidewyrm)")).toBe(
        false,
      );
      expect(warn).not.toHaveBeenCalled();
      tick(1);
      expect(ground.stalled("lagoon:raid", " (raid boss tidewyrm)")).toBe(true);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toMatch(
        /lagoon:raid \(raid boss tidewyrm\) made no progress for 4000 ms, still waiting for arena-floor-lagoon, raid-world-lagoon/,
      );
      // It stays let go for that ground (Start never closes again), quietly.
      ground.ready([floor, world]);
      expect(ground.stalled("lagoon:raid")).toBe(true);
      expect(warn).toHaveBeenCalledTimes(1);
      // Another ground waits afresh, and so does this one when wanted again.
      expect(ground.stalled("sky-terrace:raid")).toBe(false);
      expect(ground.stalled("lagoon:raid")).toBe(false);
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  it("waits for what it is painted from, then paints, then lets it go", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { ground, pending, tick } = setUp();
      let here = false;
      const from = { here: () => here, drop: vi.fn() };
      ground.stalled("court-canyon");
      // Slower than a stall, a picture on its way still holds the loading screen.
      for (let s = 0; s < 3; s++) {
        expect(ground.ready([floor], from)).toBe(false);
        expect(pending.size).toBe(1);
        tick(GROUND_STALL_MS - 1);
        expect(ground.stalled("court-canyon")).toBe(false);
      }
      here = true;
      expect(ground.ready([floor], from)).toBe(false);
      expect(from.drop).not.toHaveBeenCalled();
      tick(GROUND_STALL_MS);
      expect(ground.stalled("court-canyon")).toBe(true);
      // Nothing left to paint: the pictures go.
      expect(ground.ready([], from)).toBe(true);
      expect(from.drop).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  // 2 Jan 2027: the Spire's next boss floor was painted before its model's
  // pictures came, and stayed one plain color for its whole fight.
  it("paints a coming floor ahead only once its pictures are here", () => {
    const { ground, pending } = setUp();
    const ask = vi.spyOn(ground, "ask");
    let here = false;
    const from = { here: () => here, drop: vi.fn() };
    expect(ground.ahead(floor, from)).toBe(false);
    expect(ask).not.toHaveBeenCalled();
    here = true;
    expect(ground.ahead(floor, from)).toBe(false);
    expect(ask).toHaveBeenCalledWith(floor);
    expect(from.drop).not.toHaveBeenCalled();
    expect(pending.size, "the floor on show waits for nothing").toBe(0);
    made.add("arena-floor-lagoon");
    expect(ground.ahead(floor, from)).toBe(true);
    expect(from.drop).toHaveBeenCalledTimes(1);
  });
  it("knows what every modeled boss floor of the Spire is painted from", () => {
    const modeled = [1, 2, 3, 4, 5, 6, 7]
      .map(spireSummitFloorId)
      .filter((floor) => spireSummitArt(floor)!.picture in MODELED_ARENAS);
    expect(modeled.length).toBeGreaterThan(3);
    for (const floor of modeled) expect(summitFrom(floor), floor).toBeTruthy();
  });

  it("isn't stalled while a story court's pictures are still coming", () => {
    // arena-scene.ts asks for none of its painting until they are all here.
    const { ground, tick } = setUp();
    ground.stalled("spire-1-1-wave-story");
    for (let s = 0; s < 3; s++) {
      ground.waits();
      tick(GROUND_STALL_MS - 1);
      expect(ground.stalled("spire-1-1-wave-story")).toBe(false);
    }
  });

  it("waits as long as pictures keep being asked for", () => {
    const { ground, tick } = setUp();
    ground.stalled("lagoon:raid");
    ground.ready([floor]);
    tick(GROUND_STALL_MS - 500);
    ground.ready([floor, world]);
    tick(GROUND_STALL_MS - 500);
    expect(ground.stalled("lagoon:raid")).toBe(false);
  });

  it("starts a new wait when a ground is wanted after a long quiet fight", () => {
    const { ground, tick } = setUp();
    expect(ground.ready([])).toBe(true);
    tick(10 * 60_000);
    // Asked for earlier (the Spire's next floor), wanted only now.
    ground.ask(floor);
    tick(10 * 60_000);
    expect(ground.stalled("spire-1-2-wave")).toBe(false);
    tick(1000);
    expect(ground.ready([floor])).toBe(false);
    expect(ground.stalled("spire-1-2-wave")).toBe(false);
  });

  it("gives up on a ground no frame ever asks for (the battle loop stopped)", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { ground, tick } = setUp();
      expect(ground.stalled("sky-terrace:raid", " (raid boss emberwing)")).toBe(
        false,
      );
      tick(GROUND_STALL_MS);
      expect(ground.stalled("sky-terrace:raid", " (raid boss emberwing)")).toBe(
        true,
      );
      expect(String(warn.mock.calls[0][0])).toContain(
        "still waiting for a frame to ask for its pictures",
      );
    } finally {
      warn.mockRestore();
    }
  });
});
