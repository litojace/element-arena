import { describe, expect, it } from "vitest";
import { CEILING } from "../../apps/client/src/skins/legend-victories";
import {
  goldTone,
  mythicScene,
  voidTone,
} from "../../apps/client/src/skins/mythic-moments";
import { MOON_JAR } from "../../apps/client/src/skins/mythic-moments/moon-jar";
import {
  ribbon,
  type G,
  type Pt,
} from "../../apps/client/src/skins/signature/shapes";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import { NONE } from "../../apps/client/src/skins/still-piece";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { stillSkinPiece } from "../../apps/client/src/skins/still-skin-piece";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { outlineRecorder } from "../../scripts/effect-spread/outline";
import { recorder } from "./fx-recorder";

/**
 * What a Mythical plays as it arrives and as it wins (mythic-moments/): a
 * Void Knight's gate and greatsword, a Goldmend's moon jar and mended plate.
 */
const mythicals = CHAMPION_SKINS.filter(
  (s) => s.collection === "void" || s.collection === "goldmend",
);
const LOOK = GOLDMEND_LOOK.voltkit!;
const SLOTS = ["entrance", "victory"] as const;
const FLOOR = WORLD_ART.fighterFeet;
/** Fainter than this it is light in the air, not a shape. */
const LIGHT = 0.05,
  SHAPE = 0.3;

const covers = (pts: Pt[], x: number, y: number) =>
  pts.reduce((inside, a, i) => {
    const b = pts[(i || pts.length) - 1];
    return a.y > y !== b.y > y &&
      x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x
      ? !inside
      : inside;
  }, false);

/** All a skin's scene draws over its whole life, as one outline. */
function whole(slot: (typeof SLOTS)[number], skin: string, faintest: number) {
  const scene = mythicScene(slot, SKIN_ART[skin])!,
    { g, reach } = outlineRecorder(faintest);
  for (const plain of [false, true])
    for (let t = 0; t <= scene.length; t += 1 / 30)
      scene.draw(g as never, g as never, t, WORLD_ART.groundY, plain);
  return reach;
}

describe("Mythicals' own moments", () => {
  it("hides the champion only while the moon jar is shut", () => {
    // Shut: its belly is whole from side to side; only the neck may still
    // be on its way.
    const at = (t: number) => {
      const r = recorder();
      MOON_JAR.draw(NONE, r.g as never, 0, 0, 1, t, 0.4, true, goldTone(LOOK));
      const { minX, maxX } = r.bounds();
      return [minX, maxX];
    };
    const shut = at(0.6);
    for (let t = 0; t <= MOON_JAR.length; t += 1 / 120)
      if (MOON_JAR.seen!(t) < 0.05)
        at(t).forEach((edge, i) =>
          expect(Math.abs(edge - shut[i]), `${t}`).toBeLessThan(4),
        );
    const seen = (t: number) => MOON_JAR.seen!(t);
    expect([0, 0.24, 0.32, 0.69, 0.75, 1].map(seen)).toEqual([
      1, 1, 0, 0, 1, 1,
    ]);
  });

  it("keeps the moon jar's gold and glaze within the jar", () => {
    const gilt = new Set<number>(
        Object.values(goldTone(LOOK)).filter((v) => typeof v === "number"),
      ),
      pieces: Pt[][] = [],
      paint: Pt[][] = [];
    let tone = 0,
      wide = 0;
    const g: G = new Proxy({} as never, {
      get: (_t, name: string) => (first: never, second: never) => {
        if (name === "fillStyle") tone = first;
        if (name === "lineStyle") [wide, tone] = [first, second];
        const edge = name === "strokePoints" && ribbon(first, () => wide / 2);
        if (edge && gilt.has(tone)) paint.push(edge);
        if (name === "fillPoints")
          (gilt.has(tone) ? paint : pieces).push(first);
        return g;
      },
    });
    MOON_JAR.draw(NONE, g, 0, 0, 1, 0.66, 0.4, false, goldTone(LOOK));
    // Its gilt foot and lip are its own shapes; between them all is painted on.
    const painted = paint.filter((pts) =>
      pts.every(({ y }) => y < FLOOR - 5 && y > FLOOR - 97),
    );
    expect(painted.length).toBeGreaterThan(20);
    for (const p of painted.flat())
      expect(
        // A hair in from the edge it may lie on.
        pieces.some((piece) => covers(piece, p.x * 0.985, p.y - 0.05)) ||
          pieces.some((piece) => covers(piece, p.x * 0.985, p.y + 0.4)),
        `gold at ${p.x.toFixed(1)}, ${(FLOOR - p.y).toFixed(1)} up`,
      ).toBe(true);
  });

  it("are there for all 36, moving and still", () => {
    expect(mythicals).toHaveLength(36);
    for (const { id } of mythicals)
      for (const slot of SLOTS) {
        const under = recorder(),
          front = recorder();
        stillSkinPiece(slot, id)!.draw(under.g as never, front.g as never, {});
        // Only the moon jar is drawn over its own fighter.
        const jar = slot === "entrance" && id.endsWith("-goldmend");
        expect(front.calls.length > 0, `${id} ${slot}`).toBe(jar);
        expect(under.calls.length + front.calls.length).toBeGreaterThan(20);
      }
  });

  // Every Void Knight: the sword's guard has a shape for each crest.
  it.each(
    mythicals
      .filter((s) => s.collection === "void" || s.champion === "voltkit")
      .flatMap((s) => SLOTS.map((slot) => [s.id, slot] as const)),
  )("%s's %s stays under the name and the health bar", (id, slot) => {
    const reach = whole(slot, id, LIGHT);
    expect(reach(-1000, FLOOR - CEILING)).toEqual({ left: 0, right: 0 });
  });

  it.each(["voltkit-stormcrown", "voltkit-goldmend"])(
    "%s's leave the front of the fighter's own ring and Aura uncovered",
    (id) => {
      for (const slot of SLOTS)
        expect(whole(slot, id, SHAPE)(FLOOR + 8, FLOOR + 60), slot).toEqual({
          left: 0,
          right: 0,
        });
    },
  );

  it("the moon jar's pieces fade before they reach the next fighter", () => {
    const { left, right } = whole(
      "entrance",
      "voltkit-goldmend",
      SHAPE,
    )(-1000, 1000);
    // Two fighters side by side stand about 110 px apart: 157 units.
    expect(Math.max(left, right)).toBeLessThan(80);
  });

  it("no two Void Knights look the same", () => {
    const tones = mythicals
      .filter((s) => s.collection === "void")
      .map((s) => JSON.stringify(voidTone(SKIN_ART[s.id])));
    expect(new Set(tones).size).toBe(18);
  });
});
