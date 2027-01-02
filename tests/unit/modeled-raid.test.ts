import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RULES, type Rect } from "@arena/shared";
import { MODELED_RAID_RECT } from "../../apps/client/src/court-frame";
import {
  floorIdOf,
  groundFrom,
  paintJob,
  paintJobKey,
  paintJobSize,
  sheetJobs,
  worldEdge,
  worldRect,
  worldRound,
  type PaintJob,
  type ShownGround,
} from "../../apps/client/src/court-paint/jobs";
import { pieceRect } from "../../apps/client/src/courts/modeled-court";
import { modeledPictures } from "../../apps/client/src/courts/modeled-pictures";
import type { ModeledPieces } from "../../apps/client/src/courts/modeled-pieces";
import { MODELED_ARENAS } from "../../apps/client/src/courts/modeled-raid";
import { raisePillars } from "../../apps/client/src/courts/raise-pillars";
import {
  frameBlock,
  frameShadow,
} from "../../apps/client/src/raid-grumble-pillars";
import {
  RAID_WORLDS,
  WORLD,
  type RaidWorldId,
} from "../../apps/client/src/world-art";
import {
  RAID_ARENAS,
  raidModelOf,
} from "../../scripts/court-blender/raid-layout";
import type { Window } from "../../scripts/court-blender/windows";
import { canvasLog } from "./canvas-log";

/*
 * The client's place for a raid arena modeled in Blender
 * (courts/modeled-raid.ts; docs/modeled-courts.md). The arena below is laid
 * out as scripts/court-blender/cut.py would, with no pictures of its own.
 */
const rect = ([x0, x1, y0, y1]: Window) => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
const COLISEUM = "raid-coliseum";
function modeled(arena: RaidWorldId): ModeledPieces {
  const { cover, windows } = raidModelOf(arena);
  const from = { x: 0, y: 0, w: 1, h: 1 };
  return {
    name: "raid-tried",
    cover: cover.map((foot, i) => ({
      foot,
      from,
      shade: { at: rect(windows[`shade-${i}`]), from },
    })),
    plain: { ground: "#777", wall: "#555", cover: "#999", coverEdge: "#222" },
  };
}
const shipped = { ...MODELED_ARENAS };
afterEach(() => {
  for (const id of RAID_ARENAS) delete MODELED_ARENAS[id];
  Object.assign(MODELED_ARENAS, shipped);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** A painter's page, whose every canvas call is written down. */
function page() {
  const log = canvasLog();
  for (const [name, value] of Object.entries(log.page))
    vi.stubGlobal(name, value);
  return log;
}
const raidIn = (arena: string, more: Partial<ShownGround> = {}) =>
  ({
    arena: arena === COLISEUM ? "classic" : arena,
    raid: true,
    courtRaid: arena === COLISEUM,
    laid: "",
    spire: false,
    ...more,
  }) as ShownGround;
const floorOf = (id: string): PaintJob => ({ kind: "floor", id, bake: 1 });

describe("an arena without a model", () => {
  /**
   * What each floor and world drew before there was a place for a modeled one
   * (every canvas call, tests/unit/canvas-log.ts). Change a line only with a
   * change meant to be seen in that arena's own painting.
   */
  const DRAWN: Record<RaidWorldId, [floor: string, world: string]> = {
    "raid-coliseum": ["f98a1cd4229bd37c", "fd0ab935b620dd3b"],
    lagoon: ["9077f0d6a421eac8", "7d2f11c867d79d09"],
    "lantern-yard": ["fb85ad98578a6e46", "346f39db0de0cd1e"],
    "cloud-deck": ["9d4e345fa96ee817", "eadd8662068f6fdd"],
    "sun-atrium": ["e05cffd133cacb96", "c7dfb8e119086f8f"],
    "sky-terrace": ["e543910e959f4644", "f9195e88a740f746"],
    "conductor-ring": ["0eba8e8d89975eeb", "8eecc2c4fd74a9ff"],
  };
  const drawn = (job: PaintJob) => {
    const log = page();
    paintJob(log.c, job);
    return log.digest();
  };
  it.each(Object.keys(DRAWN) as RaidWorldId[])(
    "%s draws exactly what it drew",
    (id) => {
      delete MODELED_ARENAS[id];
      const world: PaintJob = { kind: "raid-world", world: id };
      expect([drawn(floorOf(id)), drawn(world)]).toEqual(DRAWN[id]);
      expect(worldRect(world)).toEqual({
        x: WORLD.x,
        y: WORLD.y,
        w: WORLD.width,
        h: WORLD.height,
      });
      expect(worldEdge(world)).toBe(RAID_WORLDS[id].edge);
      const on = raidIn(id);
      expect(groundFrom(on)).toBeUndefined();
      expect(sheetJobs(on)).toEqual([]);
    },
  );
});

describe("a modeled arena", () => {
  let pictures: [string, Rect][];
  beforeEach(() => {
    for (const id of RAID_ARENAS) MODELED_ARENAS[id] = modeled(id);
    pictures = [];
    vi.spyOn(modeledPictures, "draw").mockImplementation((_, name, to) => {
      pictures.push([name, to]);
      return true;
    });
  });
  const painted = (job: PaintJob) => {
    const log = page();
    paintJob(log.c, job);
    return log.calls();
  };

  it.each(RAID_ARENAS)("%s is its pictures, then its landmarks", (id) => {
    const marks = painted(floorOf(id));
    expect(pictures).toEqual([
      ["raid-tried-floor", { x: 0, y: 0, w: RULES.width, h: RULES.height }],
    ]);
    // Its rim at least; never the painted court under it.
    expect(marks).toBeGreaterThan(5);
    const world = worldRound(raidIn(id))!;
    pictures.length = 0;
    painted(world);
    expect(pictures).toEqual([["raid-tried-around", MODELED_RAID_RECT]]);
    // The same texture as the painted world's: no more memory.
    expect(paintJobSize(world)).toEqual({ width: 1620, height: 810 });
    expect(worldEdge(world)).toBe("#555");
  });

  it("only the Coliseum has cover of its own", () => {
    for (const id of RAID_ARENAS)
      expect(sheetJobs(raidIn(id)).map(paintJobKey), id).toEqual(
        id === COLISEUM ? ["raid-tried-cover", "raid-tried-shade"] : [],
      );
    for (const job of sheetJobs(raidIn(COLISEUM))) {
      pictures.length = 0;
      painted(job);
      expect(pictures).toHaveLength(5);
    }
  });

  it("waits for the pictures of what shows, and no others", () => {
    const ready = vi.spyOn(modeledPictures, "ready").mockReturnValue(false);
    const asked = (on: ShownGround) => {
      ready.mockClear();
      expect(groundFrom(on)!.here()).toBe(false);
      return ready.mock.calls.flatMap(([names]) =>
        names.map((name) => name.split("-").at(-1)),
      );
    };
    expect(asked(raidIn("lagoon"))).toEqual(["floor", "around"]);
    expect(asked(raidIn(COLISEUM))).toEqual([
      "floor",
      "around",
      "cover",
      "shade",
    ]);
    // The climb's boss floor: the same court under its grade, its own sky.
    const summit = raidIn(COLISEUM, { spire: true });
    expect(floorIdOf(summit)).toBe("spire-summit");
    expect(asked(summit)).toEqual(["floor", "cover", "shade"]);
    expect(asked(raidIn("lagoon", { spire: true }))).toEqual(["floor"]);
  });
});

describe("the Coliseum's pillars", () => {
  /** A battle scene as far as the pillar rig needs one. */
  function scene() {
    const frames = new Map<string, Map<string, { w: number; h: number }>>();
    const placed = new Map<string, Record<string, any>>();
    const texture = (key: string) => ({
      has: (name: string) => !!frames.get(key)?.has(name),
      add: (
        ...[name, , , , w, h]: [string, number, number, number, number, number]
      ) => void frames.get(key)!.set(name, { w, h }),
    });
    const image = (x: number, y: number, key: string, frame: string) => {
      const img: Record<string, any> = { x, y, key, frame, origin: [0, 0] };
      const chain = (set: (...a: any[]) => object) =>
        ((...a: any[]) => Object.assign(img, set(...a))) as any;
      img.setTexture = chain((key, frame) => {
        if (!frames.get(key)?.has(frame))
          throw new Error(`no frame "${frame}" in "${key}"`);
        return { key, frame };
      });
      img.setScale = chain((scale) => ({ scale }));
      img.setDisplayOrigin = chain((...origin) => ({ origin }));
      img.setName = chain((name) => (placed.set(name, img), { name }));
      for (const set of ["Origin", "Depth", "BlendMode", "Visible"])
        img[`set${set}`] = chain(() => ({}));
      return img;
    };
    const made = (key: string) => frames.set(key, new Map());
    return {
      made,
      placed,
      scene: {
        textures: { exists: (key: string) => frames.has(key), get: texture },
        add: { image },
        children: { getByName: (name: string) => placed.get(name) },
      } as never,
    };
  }
  /** Where a picture lies: its corner and its size, in world px. */
  const lies = ({ x, y, origin, scale }: Record<string, any>) => ({
    x: x - origin[0] * scale,
    y: y - origin[1] * scale,
  });

  it("wear the model's stone and shade, each on its own footprint", () => {
    const model = (MODELED_ARENAS[COLISEUM] = modeled(COLISEUM));
    const { made, placed, scene: battle } = scene();
    made("grumble-pillars-atlas");
    for (const job of sheetJobs(raidIn(COLISEUM))) made(paintJobKey(job));
    raisePillars(battle, (y) => 1 + y / 1000);
    expect(model.cover).toHaveLength(5);
    model.cover.forEach(({ foot, shade }, i) => {
      const block = placed.get(`pillar-block${i}`)!,
        shadow = placed.get(`pillar-shadow${i}`)!;
      expect(block).toMatchObject({
        key: "raid-tried-cover",
        frame: `cover-${i}`,
      });
      expect(shadow).toMatchObject({
        key: "raid-tried-shade",
        frame: `shade-${i}`,
      });
      // The rig sets a pillar's picture by the corner of its own frame.
      expect(block).toMatchObject({
        x: frameBlock(foot).x,
        y: frameBlock(foot).y,
      });
      expect(shadow.x).toBe(frameShadow(foot).x);
      const at = pieceRect(foot);
      expect(lies(block).x).toBeCloseTo(at.x);
      expect(lies(block).y).toBeCloseTo(at.y);
      expect(lies(shadow).x).toBeCloseTo(shade.at.x);
      expect(lies(shadow).y).toBeCloseTo(shade.at.y);
      // Its cracks, light and rubble stay the rig's.
      expect(placed.get(`pillar-rubble${i}`)!.key).toBe(
        "grumble-pillars-atlas",
      );
    });
  });

  it("stay as they were without a model", () => {
    delete MODELED_ARENAS[COLISEUM];
    const { made, placed, scene: battle } = scene();
    made("grumble-pillars-atlas");
    raisePillars(battle, () => 0);
    for (const img of placed.values())
      expect(img).toMatchObject({
        key: "grumble-pillars-atlas",
        origin: [0, 0],
      });
  });
});
