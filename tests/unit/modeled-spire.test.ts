import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RULES } from "@arena/shared";
import { SPIRE_FLOORS, SPIRE_ZONES } from "../../packages/shared/src/spire";
import {
  SPIRE_COURT_LAYOUTS,
  SPIRE_STAIRS,
  spireCourtLayout,
} from "../../packages/shared/src/spire-court";
import { BLOCK_PAD } from "../../apps/client/src/court-frame";
import {
  MODELED_ZONES,
  framedSheets,
  spirePaintedFrom,
  spireSheetJobs,
  standingOn,
  type ModeledZone,
} from "../../apps/client/src/courts/modeled-spire";
import { BOLT_PIECES } from "../../apps/client/src/courts/modeled-bolts";
import { lampLight } from "../../apps/client/src/courts/modeled-lamps";
import { MODELED_ARENAS } from "../../apps/client/src/courts/modeled-raid";
import { modeledPictures } from "../../apps/client/src/courts/modeled-pictures";
import {
  groundFrom,
  paintJob,
  paintJobKey,
  paintJobSize,
} from "../../apps/client/src/court-paint/jobs";
import {
  packSpirePieces,
  spireFloorPieces,
  starGlints,
  tintAtHeight,
} from "../../apps/client/src/spire-court-art";
import { MODELED_SPIRE_RECT } from "../../apps/client/src/spire-court-frame";
import {
  SPIRE_ATLAS_K,
  SpireCourtRig,
  type SpireCourtView,
} from "../../apps/client/src/spire-court-rig";
import nearOf1 from "../../apps/client/src/courts/painted/spire-zone-1-near.json";
import { spireModelOf } from "../../scripts/court-blender/spire-layout";
import type { Window } from "../../scripts/court-blender/windows";

/*
 * The client's place for a Spire zone modeled in Blender
 * (courts/modeled-spire.ts; docs/modeled-courts.md): the zone below is laid out
 * as scripts/court-blender/cut.py would, with no pictures of its own.
 */
const rect = ([x0, x1, y0, y1]: Window) => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
function zoneOf(id: number): ModeledZone {
  const { cover, windows, stairs } = spireModelOf(id);
  const from = { x: 0, y: 0, w: 1, h: 1 };
  return {
    name: `spire-zone-${id}`,
    cover: cover.map((foot, i) => ({
      foot,
      from,
      ...(i === stairs && { lit: from }),
      shade: { at: rect(windows[`shade-${i}`]), from },
    })),
    plain: { ground: "#777", wall: "#555", cover: "#999", coverEdge: "#222" },
    glow: { x: 52, y: 400 },
    // As shipped: how much of the texture px these take is the question.
    near: nearOf1,
    sky: {
      lights: [
        [250, 200, 180],
        [100, 110, 180],
      ],
      stars: [],
    },
  };
}
const view = (floor: number): SpireCourtView => {
  const { zone, kind } = SPIRE_FLOORS[floor];
  return { zone, floor, kind };
};
const shipped = { ...MODELED_ZONES };
beforeEach(() => {
  MODELED_ZONES[1] = zoneOf(1);
});
afterEach(() => {
  for (const id of Object.keys(MODELED_ZONES)) delete MODELED_ZONES[+id];
  Object.assign(MODELED_ZONES, shipped);
  vi.restoreAllMocks();
});

const pixels = (jobs: ReturnType<typeof spireSheetJobs>) =>
  jobs
    .map(paintJobSize)
    .reduce((sum, { width, height }) => sum + width * height, 0);

/** A canvas that notes where each picture lands, and its clip, in its own px. */
function boxes() {
  type Box = { x: number; y: number; w: number; h: number };
  let m = { k: 1, x: 0, y: 0 },
    path: Box,
    clip: Box;
  const kept: { m: typeof m; clip: Box }[] = [];
  const drawn: { clip: Box; box: Box }[] = [];
  const at = (x: number, y: number, w: number, h: number): Box => ({
    x: m.x + x * m.k,
    y: m.y + y * m.k,
    w: w * m.k,
    h: h * m.k,
  });
  const ctx = {
    save: () => kept.push({ m, clip }),
    restore: () => ({ m, clip } = kept.pop()!),
    beginPath: () => {},
    rect: (...r: [number, number, number, number]) => (path = at(...r)),
    clip: () => (clip = path),
    scale: (k: number) => (m = { ...m, k: m.k * k }),
    setTransform: (k: number, _b: 0, _c: 0, _d: number, x: number, y: number) =>
      (m = { k, x, y }),
    drawImage: (_: unknown, ...r: [number, number, number, number]) =>
      drawn.push({ clip, box: at(...r) }),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, drawn };
}

describe("a zone a newer server has and this app doesn't know", () => {
  const unknown: SpireCourtView = { zone: 8, floor: 71, kind: "wave" };
  it("shows the first zone's model, every stone and picture of it", () => {
    const ready = vi.spyOn(modeledPictures, "ready").mockReturnValue(true);
    expect(spirePaintedFrom(unknown, "test")!.here()).toBe(true);
    const names = ready.mock.calls[0][0];
    expect(names).toContain("spire-zone-1-floor");
    expect(names.every((n) => n.startsWith("spire-zone-1-"))).toBe(true);
    expect(spireSheetJobs(unknown).map(paintJobSize)).toEqual(
      spireSheetJobs(view(1)).map(paintJobSize),
    );
  });
});

describe("where no zone shows", () => {
  it("nothing is asked for: no climb, or a story court on its floor", () => {
    expect(spireSheetJobs(undefined)).toEqual([]);
    for (const v of [undefined, { ...view(1), look: "roots" } as const]) {
      expect(spireSheetJobs(v)).toEqual([]);
      expect(spirePaintedFrom(v, "test")).toBeUndefined();
    }
  });
});

describe("a modeled zone", () => {
  it("has a stone for every set's cover, and the stairs, lit too", () => {
    const zone = MODELED_ZONES[1];
    for (const { blocks } of Object.values(SPIRE_COURT_LAYOUTS))
      for (const foot of blocks)
        expect(zone.cover[+standingOn(zone, foot).stone.slice(6)].foot).toEqual(
          foot,
        );
    expect(standingOn(zone, SPIRE_STAIRS).lit).toMatch(/^lit-/);
    expect(() => standingOn(zone, { x: 1, y: 2, w: 3, h: 4 })).toThrow(
      /spire-zone-1.*1,2/,
    );
  });

  it("paints every piece whole, inside its own frame of the texture", () => {
    for (const job of spireSheetJobs(view(1))) {
      const { ctx, drawn } = boxes();
      vi.spyOn(modeledPictures, "draw").mockImplementation((c, _, to) => {
        c.drawImage({} as never, to.x, to.y, to.w, to.h);
        return true;
      });
      paintJob(ctx, job);
      const { width, height } = paintJobSize(job);
      const [sheet] = framedSheets(
        { exists: () => false } as never,
        view(1),
      ).filter((s) => s.key === paintJobKey(job));
      expect(drawn, job.sheet).toHaveLength(sheet.pieces.length);
      drawn.forEach(({ clip, box }, i) => {
        // Its frame is on the texture, and the picture fills all of it but
        // the px round it that keeps neighbors apart.
        expect(clip.x + clip.w).toBeLessThanOrEqual(width);
        expect(clip.y + clip.h).toBeLessThanOrEqual(height);
        const name = `${job.sheet} ${i}`;
        expect(box.x, name).toBeLessThanOrEqual(clip.x + 1.01);
        expect(box.y, name).toBeLessThanOrEqual(clip.y + 1.01);
        expect(box.x + box.w, name).toBeGreaterThanOrEqual(
          clip.x + clip.w - 2.01,
        );
        expect(box.y + box.h, name).toBeGreaterThanOrEqual(
          clip.y + clip.h - 2.01,
        );
      });
    }
  });

  it("has sky all round the platform, and none spent under it", () => {
    const sky = framedSheets({ exists: () => false } as never, view(10));
    const bands = sky
      .filter((s) => !s.key.endsWith("-near"))
      .flatMap((s) => s.pieces);
    const at = (x: number, y: number) =>
      bands.filter(
        (b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h,
      ).length;
    const { x, y, w, h } = MODELED_SPIRE_RECT;
    for (let px = x + 5; px < x + w; px += 10)
      for (let py = y + 5; py < y + h; py += 10) {
        const court = px > 0 && px < RULES.width && py > 0 && py < RULES.height;
        if (!court) expect(at(px, py), `${px},${py}`).toBe(1);
        else if (px > 10 && px < 1590 && py > 10 && py < 890)
          expect(at(px, py), `${px},${py}`).toBe(0);
      }
  });

  it("shows what stands close by sharper, clear of the platform", () => {
    const sheets = framedSheets({ exists: () => false } as never, view(10));
    const [near] = sheets.filter((s) => s.key.endsWith("-near"));
    expect(near.pieces.length).toBeGreaterThan(0);
    for (const { k } of sheets.filter((s) => s !== near))
      expect(near.k).toBeGreaterThan(2 * k);
    for (const { x, y, w, h } of near.pieces) {
      expect(x + w <= 0 || x >= RULES.width || y + h <= 0).toBe(true);
      expect(x).toBeGreaterThanOrEqual(MODELED_SPIRE_RECT.x);
      expect(x + w).toBeLessThanOrEqual(
        MODELED_SPIRE_RECT.x + MODELED_SPIRE_RECT.w,
      );
    }
  });

  it("names the pictures of what shows, and holds them until painted", () => {
    const ready = vi.spyOn(modeledPictures, "ready").mockReturnValue(false),
      drop = vi.spyOn(modeledPictures, "drop");
    const wave = spirePaintedFrom(view(1), "battle")!;
    expect(wave.here()).toBe(false);
    wave.drop();
    const names = ["floor", "cover", "shade", "around", "near"].map(
      (part) => `spire-zone-1-${part}`,
    );
    expect(ready).toHaveBeenCalledWith(names, 'battle "spire-zone-1"');
    expect(drop).toHaveBeenCalledWith(names, 'battle "spire-zone-1"');
    spirePaintedFrom(view(10), "battle")!.here();
    expect(ready).toHaveBeenLastCalledWith(
      ["spire-zone-1-around", "spire-zone-1-near"],
      'battle "spire-zone-1"',
    );
  });

  it("waits for the boss floor's court as well as its own sky", () => {
    const ready = vi.spyOn(modeledPictures, "ready").mockReturnValue(false);
    const on = {
      arena: "classic",
      raid: true,
      courtRaid: true,
      laid: "",
      spire: true,
    } as const;
    MODELED_ARENAS["raid-coliseum"] = { ...zoneOf(1), name: "raid-coliseum" };
    try {
      expect(groundFrom(on, view(10))!.here()).toBe(false);
    } finally {
      delete MODELED_ARENAS["raid-coliseum"];
    }
    const asked = ready.mock.calls.map(([names]) => names[0].split("-")[0]);
    expect(asked).toEqual(["spire", "raid"]);
  });
});

/** The most texture px a zone took when code painted it, measured before that
 * painting went (2 Jan 2027): its sky, and its floors' largest atlas. */
const PAINTED = { sky: 736_376, atlas: 1_484_170 };

describe.each(Object.keys(shipped).map(Number))("zone %i as shipped", (id) => {
  const first = 10 * id - 9,
    boss = 10 * id;
  beforeEach(() => {
    MODELED_ZONES[id] = shipped[id];
  });

  it("holds no more texture px than it did painted by code", () => {
    // Its number and star are drawn by code, one floor at a time.
    const own = packSpirePieces(
      spireFloorPieces(id, first, "wave", SPIRE_ATLAS_K),
      SPIRE_ATLAS_K,
    );
    expect(
      pixels(spireSheetJobs(view(first))) + own.width * own.height,
    ).toBeLessThanOrEqual(PAINTED.atlas + PAINTED.sky);
    // On the boss floor, whose stones are the raid's, the sky alone.
    expect(pixels(spireSheetJobs(view(boss)))).toBeLessThanOrEqual(PAINTED.sky);
  });

  it("shows what stands close by sharper, clear of the platform", () => {
    const sheets = framedSheets({ exists: () => false } as never, view(boss));
    const [near] = sheets.filter((s) => s.key.endsWith("-near"));
    expect(near.pieces.length).toBeGreaterThan(0);
    for (const { k } of sheets.filter((s) => s !== near))
      expect(near.k).toBeGreaterThan(2 * k);
    for (const { x, y, w, h } of near.pieces) {
      expect(x + w <= 0 || x >= RULES.width || y + h <= 0).toBe(true);
      expect(x).toBeGreaterThanOrEqual(MODELED_SPIRE_RECT.x);
      expect(x + w).toBeLessThanOrEqual(
        MODELED_SPIRE_RECT.x + MODELED_SPIRE_RECT.w,
      );
    }
  });
});

/** A battle scene as far as the rig needs one: which textures there are, and
 * what is placed with which. */
function fakeScene(made: Iterable<string>) {
  const frames = new Map([...made].map((key) => [key, new Set<string>()]));
  const placed = new Set<Record<string, unknown>>();
  const image = (x: number, y: number, key: string, frame: string) => {
    if (!frames.get(key)?.has(frame))
      throw new Error(`no frame "${frame}" in "${key}"`);
    const img: Record<string, any> = { x, y, key, frame, tint: 0xffffff };
    for (const set of ["Origin", "Scale", "BlendMode", "DisplaySize"])
      img[`set${set}`] = () => img;
    img.setDepth = (depth: number) => Object.assign(img, { depth });
    img.setAlpha = (alpha: number) => Object.assign(img, { alpha });
    img.setName = (name: string) => Object.assign(img, { name });
    img.setTint = (tint: number) => Object.assign(img, { tint });
    img.setFrame = (f: string) => Object.assign(img, { frame: f });
    img.setPosition = (x: number, y: number) => Object.assign(img, { x, y });
    img.destroy = () => placed.delete(img);
    placed.add(img);
    return img;
  };
  const textures = {
    exists: (key: string) => frames.has(key),
    get: (key: string) => ({
      has: (name: string) => frames.get(key)!.has(name),
      add: (name: string) => frames.get(key)!.add(name),
      getSourceImage: () => ({}),
    }),
    remove: (key: string) => frames.delete(key),
  };
  return { scene: { add: { image }, textures } as never, frames, placed };
}

describe("the rig on a modeled zone", () => {
  beforeEach(() => vi.stubGlobal("HTMLCanvasElement", class {}));
  afterEach(() => vi.unstubAllGlobals());
  /** The sheets are painted with the ground, the number's atlas by the rig. */
  function climb() {
    const own = [1, 2, 5, 9].map((f) => `spire-court-1-${f}`);
    const keys = spireSheetJobs(view(1)).map(paintJobKey);
    const made = fakeScene([...keys, ...own]);
    for (const key of own)
      for (const name of ["number", "star", "lamp", "bolt0", "bolt1"])
        made.frames.get(key)!.add(name);
    // The boss floor has no number: a star at most.
    made.frames.set("spire-court-1-10", new Set(["star"]));
    return {
      ...made,
      keys,
      rig: new SpireCourtRig(made.scene, (y) => 1 + y / 1000),
      names: () => [...made.placed].map((p) => p.name),
    };
  }

  it.each([1, 2, 5])("stands floor %i's stones on their feet", (floor) => {
    const { rig, placed } = climb();
    rig.show(view(floor));
    const { blocks } = spireCourtLayout(floor, view(floor).kind)!;
    const zone = MODELED_ZONES[1];
    for (const foot of [...blocks, SPIRE_STAIRS]) {
      const { stone, shadow } = standingOn(zone, foot);
      const [up, down] = [stone, shadow].map((name) =>
        [...placed].filter((p) => p.name === `spire-${name}`),
      );
      expect(up).toHaveLength(1);
      expect(up[0]).toMatchObject({
        x: foot.x - BLOCK_PAD,
        y: foot.y - BLOCK_PAD,
        // Sorted with the fighters by its front edge.
        depth: 1 + (foot.y + foot.h) / 1000,
      });
      expect(down).toHaveLength(1);
      expect(down[0].depth).toBe(-9.5);
    }
    const stones = [...placed].filter((p) => /^spire-cover-/.test(`${p.name}`));
    expect(stones).toHaveLength(blocks.length + 1);
    expect(rig.fronts).toEqual([...blocks, SPIRE_STAIRS].map((o) => o.y + o.h));
    // The sky darkens with the climb; the stones keep their crystals' light.
    const sky = [...placed].filter((p) => /^spire-sky-/.test(`${p.name}`));
    expect(sky).toHaveLength(4 + zone.near.length);
    for (const [those, tint] of [
      [stones, 0xffffff],
      [sky, tintAtHeight(floor, ...zone.sky.lights)],
    ] as const) {
      expect(new Set(those.map((p) => p.tint))).toEqual(new Set([tint]));
    }
    expect(sky[0].tint === 0xffffff).toBe(floor === 1);
  });

  it("brings stars out at night, where a zone's picture has room for them", () => {
    const starsOn = (floor: number) => {
      const { rig, names } = climb();
      rig.show(view(floor));
      return names().filter((n) => n === "spire-star").length;
    };
    expect(starsOn(9)).toBe(0);
    const stars = Array.from({ length: 9 }, (_, i) => ({ x: -50, y: i * 40 }));
    MODELED_ZONES[1] = { ...zoneOf(1), sky: { ...zoneOf(1).sky, stars } };
    expect(starsOn(5)).toBe(0);
    expect(starsOn(9)).toBe(7);
    expect(starGlints(9, stars)[3]).toMatchObject(stars[3]);
    // A zone that is night all the way up: a few from its first floor.
    expect(starGlints(1, stars, 3)).toHaveLength(3);
    expect(starGlints(9, stars, 3)).toHaveLength(7);
  });

  it("keeps its lanterns lit as the sky round them goes dark", () => {
    const lights = [
      [200, 100, 0],
      [100, 50, 0],
    ] as const;
    const lamps = [
      { x: 98, y: -46, r: 11 },
      { x: -210, y: 632, r: 7 },
    ];
    MODELED_ZONES[1] = {
      ...zoneOf(1),
      sky: { ...zoneOf(1).sky, lights, lamps },
    };
    const lit = (floor: number) => {
      const { rig, placed } = climb();
      rig.show(view(floor));
      return [...placed].filter((p) => p.name === "spire-lamp");
    };
    expect(lit(1)).toHaveLength(0);
    expect(lit(9).map(({ x, y }) => ({ x, y }))).toEqual(
      lamps.map(({ x, y }) => ({ x, y })),
    );
    // What the dusk takes from a candle and what its lamp gives make a candle.
    const channels = (rgb: number) => [rgb >> 16, (rgb >> 8) & 255, rgb & 255];
    const candle = channels(lampLight(0));
    for (const tint of [0xffffff, 0xc4b8d6, 0x545480])
      channels(lampLight(tint)).forEach((light, i) =>
        expect(
          Math.abs(light + (candle[i] * channels(tint)[i]) / 255 - candle[i]),
        ).toBeLessThanOrEqual(0.5),
      );
    expect(lit(9)[0].tint).toBe(lampLight(tintAtHeight(9, ...lights)));
  });

  it("lets a storm's bolts come and go one at a time, clear of the floor", () => {
    const bolts = shipped[7]!.sky.bolts!;
    for (const { x, y, long, shape } of bolts) {
      const half = (long * BOLT_PIECES[shape].w) / BOLT_PIECES[shape].h / 2;
      expect(x + half < 0 || x - half > RULES.width).toBe(true);
      expect(y + long).toBeLessThan(RULES.height / 2);
    }
    MODELED_ZONES[1] = { ...zoneOf(1), sky: { ...zoneOf(1).sky, bolts } };
    const { rig, placed } = climb();
    rig.show(view(9));
    const lit = () =>
      [...placed]
        .filter((p) => /^spire-bolt/.test(`${p.name}`))
        .map((p) => p.alpha as number);
    expect(lit()).toEqual(bolts.map(() => 0));
    rig.update(1000, false, true, false, {} as never);
    rig.update(9000, false, true, false, {} as never);
    expect(lit()[0]).toBeGreaterThan(0);
    expect(
      lit()
        .slice(1)
        .every((a) => a === 0),
    ).toBe(true);
    rig.show(undefined);
    expect(lit()).toHaveLength(0);
  });

  it("takes the light of each hour on the way up", () => {
    const noon = [200, 100, 0],
      night = [0, 0, 100];
    expect(tintAtHeight(1, noon, night)).toBe(0xffffff);
    expect(tintAtHeight(10, noon, night)).toBe(0x000064);
    // Floor 4 is a third of the way up: two thirds of the way to noon.
    expect(tintAtHeight(4, noon, night)).toBe((218 << 16) | (152 << 8) | 85);
  });

  it("lights the stairs where the model says, once the floor is cleared", () => {
    const { rig, placed } = climb();
    rig.show(view(1));
    const stairs = [...placed].find((p) => p.name === "spire-cover-0")!;
    const glow = vi.fn();
    const fx = { at: vi.fn(), glow } as never;
    rig.update(0, false, true, false, fx);
    expect(stairs.frame).toBe("cover-0");
    expect(glow).not.toHaveBeenCalled();
    rig.update(0, true, true, false, fx);
    expect(stairs.frame).toBe("lit-0");
    expect(glow.mock.calls[0].slice(0, 2)).toEqual([52, 400]);
  });

  it("keeps its textures up the climb, and lets go of what a boss floor lacks", () => {
    const { rig, frames, keys } = climb();
    const left = () => keys.filter((key) => frames.has(key));
    rig.show(view(1));
    rig.show(view(2));
    expect(left()).toEqual(keys);
    rig.show(view(10));
    expect(left()).toEqual(
      ["rows", "sides", "near"].map((sheet) => `spire-zone-1-${sheet}`),
    );
    rig.show(undefined);
    expect(left()).toEqual([]);
  });
});

it("every zone shipped as modeled is a zone, its cover on the climb's", () => {
  for (const [id, zone] of Object.entries(shipped)) {
    expect(Object.keys(SPIRE_ZONES)).toContain(id);
    expect(zone!.cover.map((p) => p.foot)).toEqual(spireModelOf(+id).cover);
  }
});
