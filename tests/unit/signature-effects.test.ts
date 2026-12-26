import { describe, expect, it } from "vitest";
import {
  drawCollectionVictory,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import { LEGEND_ENTRANCES } from "../../apps/client/src/skins/legend-entrances";
import { LEGEND_VICTORIES } from "../../apps/client/src/skins/legend-victories";
import type { DrawnEntrance } from "../../apps/client/src/skins/raid-entrance-fx";
import { mythicScene } from "../../apps/client/src/skins/mythic-moments";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "../../apps/client/src/skins/signature";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { grandest } from "./covered-area";
import { cornerCounter, recorder } from "./fx-recorder";

/**
 * Signature effects (docs/signature-effects.md): each entrance and victory
 * is its own scene (owner, 22 Dec 2026: "rất nhiều hiệu ứng same same na ná
 * nhau"). These keep the promises a new one could quietly break.
 */
type Graphics = Parameters<(typeof SIGNATURE_ENTRANCES)[string]["draw"]>[0];
interface Scene {
  id: string;
  length: number;
  still: number;
  /** Draw at `t`: what lies behind the fighter, and what in front. */
  at: (
    t: number,
    plain?: boolean,
  ) => {
    under: ReturnType<typeof recorder>;
    front: ReturnType<typeof recorder>;
  };
  /** How many corners the game cuts into triangles for it at `t`. */
  corners: (t: number, plain?: boolean) => number;
}
/** How far a court's floor tilts: what the battle's rig draws them at. */
const COURT_FLAT = WORLD_ART.groundY;
const asG = (r: ReturnType<typeof recorder>) => r.g as unknown as Graphics;
/** A Legendary skin's own arrival, told apart from its victory. */
const arrival = (collection: string) => `${collection}-arrival`;
/** The entrances sold on their own, and those a Legendary skin brings. */
const ENTRANCES: Record<string, DrawnEntrance> = {
  ...SIGNATURE_ENTRANCES,
  ...Object.fromEntries(
    Object.entries(LEGEND_ENTRANCES).map(([id, d]) => [arrival(id), d]),
  ),
};
const entrances: Scene[] = Object.entries(ENTRANCES).map(([id, d]) => ({
  id,
  length: d.length,
  still: d.still,
  at: (t, plain) => {
    const under = recorder(),
      front = recorder();
    d.draw(asG(under), 0, 0, 1, t, asG(front), COURT_FLAT, plain);
    return { under, front };
  },
  corners: (t, plain) => {
    const { g, corners } = cornerCounter();
    d.draw(g as Graphics, 0, 0, 1, t, g as Graphics, COURT_FLAT, plain);
    return corners();
  },
}));
/** The victories sold on their own, and those a Legendary skin brings. */
const VICTORIES = { ...SIGNATURE_VICTORIES, ...LEGEND_VICTORIES };
const victories: Scene[] = Object.entries(VICTORIES).map(([id, d]) => ({
  id,
  length: d.length,
  still: d.still,
  at: (t, plain) => {
    const under = recorder();
    d.draw(asG(under), 0, 0, 1, t, COURT_FLAT, plain);
    return { under, front: recorder() };
  },
  corners: (t, plain) => {
    const { g, corners } = cornerCounter();
    d.draw(g as Graphics, 0, 0, 1, t, COURT_FLAT, plain);
    return corners();
  },
}));
/** The Mythicals' own, one champion of each: the rest differ in colour (and
 *  the Void Knights in their crest). */
const MYTHICALS = {
  "void-knight": "voltkit-stormcrown",
  goldmend: "voltkit-goldmend",
};
const mythic = (slot: "entrance" | "victory"): Scene[] =>
  Object.entries(MYTHICALS).map(([id, skin]) => {
    const d = mythicScene(slot, SKIN_ART[skin])!;
    return {
      id: `${id}-${slot}`,
      length: d.length,
      still: d.still,
      // The moon jar closes over its own fighter: judged as one drawing.
      at: (t, plain = false) => {
        const under = recorder();
        d.draw(asG(under), asG(under), t, COURT_FLAT, plain);
        return { under, front: recorder() };
      },
      corners: (t, plain = false) => {
        const { g, corners } = cornerCounter();
        d.draw(g as Graphics, g as Graphics, t, COURT_FLAT, plain);
        return corners();
      },
    };
  });
const KINDS = {
  entrances: [...entrances, ...mythic("entrance")],
  victories: [...victories, ...mythic("victory")],
};
const ALL = Object.values(KINDS).flat();
const tierOf = (id: string) =>
  id in LEGEND_VICTORIES || id.endsWith("-arrival")
    ? "legendary"
    : Object.keys(MYTHICALS).some((m) => id.startsWith(m))
      ? "mythic"
      : cosmeticTier(id);

/** The most room each tier may take, so eight at once stay apart. */
const ROOM = {
  rare: { w: 140, h: 130 },
  epic: { w: 240, h: 150 },
  legendary: { w: 260, h: 160 },
  mythic: { w: 340, h: 190 },
};
/**
 * The most corners a frame of one may have. Drawing is redone every frame, on
 * the phone's processor: before discs asked for the corners their size needs
 * (shapes.ts, `disc`), a scene had 14,000. A Rare, the smallest and the most
 * worn, costs half as much as the rest at most.
 */
const CORNERS = { high: 6000, low: 4000, rare: 3000 };
/** Drops, sparks and soft edges may pass the room by this much. */
const SPARE = 1.12;

/** How far to each side of the fighter, and how high over the feet, the front
 *  of something they wear (Alma Mexicana's skirt) may be drawn over them. */
const WORN = { half: 53, high: 44 };
/** Fainter than this is a glow or a shade: light in the air, not a shape. */
const SHAPE = 0.2;
type Cells = Set<string>;
/**
 * Which cells of a grid round the fighter a scene draws in, over its life:
 * `all` it paints, and its `solid` shapes alone.
 */
function silhouette(scene: Scene) {
  const all: Cells = new Set(),
    solid: Cells = new Set();
  for (const share of [0.15, 0.3, 0.45, 0.6])
    for (const [x, y, alpha] of scene.at(scene.length * share).under.points()) {
      const cell = `${share}:${Math.round(x / 12)}:${Math.round(y / 12)}`;
      all.add(cell);
      if (alpha > SHAPE) solid.add(cell);
    }
  return { all, solid };
}
const overlap = (a: Cells, b: Cells) => {
  const both = [...a].filter((c) => b.has(c)).length;
  return both / (a.size + b.size - both);
};
/**
 * How alike two scenes are, 0 to 1. A copy matches with its glows and
 * without; two wide glows over different shapes match in the glow alone.
 */
const alike = (
  a: ReturnType<typeof silhouette>,
  b: ReturnType<typeof silhouette>,
) => Math.min(overlap(a.all, b.all), overlap(a.solid, b.solid));

describe("signature effects", () => {
  it.each(ALL.map((s) => [s.id, s] as const))(
    "%s keeps to its tier's room, and in front only on the floor",
    (id, scene) => {
      const room = ROOM[tierOf(id) as keyof typeof ROOM];
      expect(room, `${id}: a tier`).toBeTruthy();
      const under = { minX: 0, maxX: 0, minY: 0 };
      for (let t = 0; t <= scene.length; t += 0.04) {
        const s = scene.at(t),
          b = s.under.bounds(),
          f = s.front.bounds();
        under.minX = Math.min(under.minX, b.minX);
        under.maxX = Math.max(under.maxX, b.maxX);
        under.minY = Math.min(under.minY, b.minY);
        // Over a fighter (this one or the next) nothing rises past the feet,
        // but for what this one wears, in front of them alone.
        const worn =
          Math.max(-f.minX, f.maxX) <= WORN.half &&
          f.minY >= WORLD_ART.fighterFeet - WORN.high;
        if (f.minY < Infinity && !worn)
          expect(f.minY, `${id} in front at ${t.toFixed(2)} s`).toBeGreaterThan(
            WORLD_ART.fighterFeet - 20,
          );
      }
      expect(under.maxX - under.minX, `${id}: width`).toBeLessThanOrEqual(
        room.w * SPARE,
      );
      expect(
        WORLD_ART.fighterFeet - under.minY,
        `${id}: height over the floor`,
      ).toBeLessThanOrEqual(room.h * SPARE);
    },
  );

  it.each(ALL.map((s) => [s.id, s] as const))(
    "%s is lighter on Low graphics, but still there",
    (id, scene) => {
      const full = scene.at(scene.still).under.calls.length,
        plain = scene.at(scene.still, true).under.calls.length;
      expect(plain, id).toBeLessThanOrEqual(full);
      expect(plain, id).toBeGreaterThan(full * 0.35);
      const busiest = (low: boolean) => {
        let most = 0;
        for (let t = 0; t <= scene.length; t += 0.04) {
          const s = scene.at(t, low);
          most = Math.max(most, s.under.calls.length + s.front.calls.length);
        }
        return most;
      };
      expect(busiest(true), id).toBeLessThan(busiest(false));
    },
  );

  it.each(ALL.map((s) => [s.id, s] as const))(
    "%s draws at whatever moment a frame falls, never too much of it",
    (id, scene) => {
      for (const plain of [false, true]) {
        const most = { corners: 0, at: 0 };
        for (let t = 0; t <= scene.length + 0.05; t += 1 / 480) {
          const corners = scene.corners(t, plain);
          if (corners > most.corners) Object.assign(most, { corners, at: t });
        }
        expect(
          most.corners,
          `${id}${plain ? " (Low)" : ""} at ${most.at.toFixed(3)} s`,
        ).toBeLessThan(
          tierOf(id) === "rare"
            ? CORNERS.rare
            : plain
              ? CORNERS.low
              : CORNERS.high,
        );
      }
    },
  );

  it.each(Object.entries(VICTORIES))(
    "%s fits its thumbnail's frame at every moment",
    (_id, { length, reach, draw }) => {
      const r = recorder();
      for (let t = 0; t <= length; t += 0.02) draw(asG(r), 0, 0, 1, t);
      const b = r.bounds();
      expect(b.minX).toBeGreaterThanOrEqual(-reach.w / 2);
      expect(b.maxX).toBeLessThanOrEqual(reach.w / 2);
      expect(b.minY).toBeGreaterThanOrEqual(-reach.h * reach.feet);
      expect(b.maxY).toBeLessThanOrEqual(reach.h * (1 - reach.feet));
    },
  );

  it("play no particles: the shared bursts and flourishes are not theirs", () => {
    for (const id of Object.keys(SIGNATURE_ENTRANCES)) {
      const emitted: unknown[] = [];
      expect(playCollectionEntrance((p) => emitted.push(p), id, 0, 0, 1)).toBe(
        true,
      );
      expect(emitted, id).toEqual([]);
    }
    for (const id of Object.keys(SIGNATURE_VICTORIES)) {
      const emitted: unknown[] = [];
      for (let t = 0; t < 3; t += 0.05)
        drawCollectionVictory(
          asG(recorder()),
          asG(recorder()),
          (p) => emitted.push(p),
          () => true,
          id,
          0,
          0,
          1,
          t,
          0.05,
          t === 0,
        );
      expect(emitted, id).toEqual([]);
    }
  });

  it.each(Object.entries(KINDS))("no two %s share a shape", (_kind, scenes) => {
    const shapes = scenes.map((s) => ({ id: s.id, cells: silhouette(s) }));
    for (const [i, a] of shapes.entries())
      for (const b of shapes.slice(i + 1))
        expect(
          alike(a.cells, b.cells),
          `${a.id} and ${b.id} fill the same space the same way`,
        ).toBeLessThan(0.5);
  });

  /** At least this much larger than the largest Legendary's: a difference
   *  seen at a glance. */
  const GRANDER = 1.25;
  // Owner, 25 Dec 2026: a Mythical's were "dù đẹp nhưng chưa hoành tráng hơn
  // legendary". Its great moment fills more of the picture than any
  // Legendary's of its kind, worn or a skin's own.
  it.each(["entrance", "victory"] as const)(
    "a Mythical's %s is grander than every Legendary's",
    (slot) => {
      const worn = Object.entries(ENTRANCES).map(([id, { length, draw }]) => ({
          id,
          length,
          draw: (g: Graphics, t: number) =>
            draw(g, 0, 0, 1, t, g, COURT_FLAT, false),
        })),
        won = Object.entries(VICTORIES).map(([id, { length, draw }]) => ({
          id,
          length,
          draw: (g: Graphics, t: number) =>
            draw(g, 0, 0, 1, t, COURT_FLAT, false),
        })),
        area = ({ length, draw }: (typeof worn)[number]) =>
          grandest(length, (g, t) => draw(g as unknown as Graphics, t)).area,
        legendary = Math.max(
          ...(slot === "entrance" ? worn : won)
            .filter(({ id }) => tierOf(id) === "legendary")
            .map(area),
        );
      expect(legendary).toBeGreaterThan(10_000);
      for (const skin of Object.values(MYTHICALS)) {
        const { length, draw } = mythicScene(slot, SKIN_ART[skin])!;
        expect(
          area({
            id: skin,
            length,
            draw: (g, t) => draw(g, g, t, COURT_FLAT, false),
          }),
          `${skin}'s ${slot}`,
        ).toBeGreaterThan(legendary * GRANDER);
      }
    },
  );

  it("would catch two scenes drawn by one recipe", () => {
    const one = silhouette(entrances[0]);
    expect(alike(one, silhouette(entrances[0]))).toBe(1);
    expect(alike(one, silhouette(victories[0]))).toBeLessThan(0.5);
  });

  it("fades out: nothing is left drawn at its last moment", () => {
    for (const scene of ALL) {
      const last = scene.at(scene.length).under;
      expect(last.strongest(), scene.id).toBeLessThan(0.02);
    }
  });
});
