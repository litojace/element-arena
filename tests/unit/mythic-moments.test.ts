import { describe, expect, it } from "vitest";
import { CEILING } from "../../apps/client/src/skins/legend-victories";
import {
  goldTone,
  mythicScene,
  voidTone,
} from "../../apps/client/src/skins/mythic-moments";
import { MENDED_PLATE } from "../../apps/client/src/skins/mythic-moments/mended-plate";
import { MOON_JAR } from "../../apps/client/src/skins/mythic-moments/moon-jar";
import { PORCELAIN } from "../../apps/client/src/skins/mythic-moments/porcelain";
import { playScene } from "../../apps/client/src/skins/mythic-moments/scene";
import { VOID_GATE } from "../../apps/client/src/skins/mythic-moments/void-gate";
import {
  IRON,
  MARKS,
  STEEL,
  type Uv,
} from "../../apps/client/src/skins/mythic-moments/void-stone";
import { VOID_SWORD } from "../../apps/client/src/skins/mythic-moments/void-sword";
import {
  ribbon,
  type G,
  type Pt,
} from "../../apps/client/src/skins/signature/shapes";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import { NONE } from "../../apps/client/src/skins/still-piece";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { stillSkinPiece } from "../../apps/client/src/skins/still-skin-piece";
import { RITE_RULES, RULES } from "../../packages/shared/src/index";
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
const SCENES = {
  void: { entrance: VOID_GATE, victory: VOID_SWORD },
  goldmend: { entrance: MOON_JAR, victory: MENDED_PLATE },
};
const FLOOR = WORLD_ART.fighterFeet;
/** Fainter than this it is light in the air, not a shape. */
const LIGHT = 0.05,
  SHAPE = 0.3;

/** Two fighters side by side stand this far apart (about 110 px); half a name
 *  and bar, and half a fighter. */
const BESIDE = 157,
  PLATE_HALF = 46,
  FIGHTER_HALF = 40;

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
    const shut = at(0.7);
    for (let t = 0; t <= MOON_JAR.length; t += 1 / 120)
      if (MOON_JAR.seen!(t) < 0.05)
        at(t).forEach((edge, i) =>
          expect(Math.abs(edge - shut[i]), `${t}`).toBeLessThan(4),
        );
    const seen = (t: number) => MOON_JAR.seen!(t);
    expect([0, 0.36, 0.44, 0.91, 0.98, 2].map(seen)).toEqual([
      1, 1, 0, 0, 1, 1,
    ]);
  });

  it.each([
    ["High", false],
    ["Low", true],
  ])("keeps the moon jar's gold within the jar on %s", (_name, plain) => {
    const gilt = new Set<number>(
        [...Object.values(goldTone(LOOK)), PORCELAIN.gilt].filter(
          (v) => typeof v === "number",
        ),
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
    MOON_JAR.draw(NONE, g, 0, 0, 1, 0.8, 0.4, plain, goldTone(LOOK));
    // Its gilt foot and lip are its own shapes; between them all is painted on.
    const painted = paint.filter((pts) =>
      pts.every(({ y }) => y < FLOOR - 5 && y > FLOOR - 97),
    );
    expect(painted.length).toBeGreaterThan(plain ? 10 : 20);
    for (const p of painted.flat())
      expect(
        // A hair in from the edge it may lie on.
        pieces.some((piece) => covers(piece, p.x * 0.985, p.y - 0.05)) ||
          pieces.some((piece) => covers(piece, p.x * 0.985, p.y + 0.4)),
        `gold at ${p.x.toFixed(1)}, ${(FLOOR - p.y).toFixed(1)} up`,
      ).toBe(true);
  });

  // Each piece of a line is a shape of its own to a phone's GPU: before Low
  // had its own drawing the jar drew 965 a frame, the plate 576.
  it.each([
    ["void", "entrance", 520],
    ["void", "victory", 260],
    ["goldmend", "entrance", 650],
    ["goldmend", "victory", 380],
  ] as const)("draws few lines on Low: %s %s", (kind, slot, most) => {
    const skin = mythicals.find((s) => s.collection === kind)!.id,
      scene = mythicScene(slot, SKIN_ART[skin])!;
    let pieces = 0,
      frames = 0;
    const g: G = new Proxy({} as never, {
      get: (_t, name: string) => (pts: Pt[], closed?: boolean) => {
        if (name === "strokePoints") pieces += pts.length - (closed ? 0 : 1);
        return g;
      },
    });
    for (let t = 0; t <= scene.length; t += 1 / 30, frames++)
      scene.draw(g, g, t, WORLD_ART.groundY, true);
    expect(pieces / frames).toBeLessThanOrEqual(most);
  });

  it("lets the moon jar's clouds come up out of nothing slowly", () => {
    /** The strongest of the clouds of each shade (they are the wide shapes),
     *  `t` seconds in. */
    const clouds = (t: number) => {
      const shades = new Map<number, number>();
      let tone = 0,
        alpha = 1;
      const g: G = new Proxy({} as never, {
        get: (_t, name: string) => (first: never, second: never) => {
          if (name === "fillStyle") [tone, alpha] = [first, second ?? 1];
          if (name === "fillPoints") {
            const xs = (first as Pt[]).map(({ x }) => x);
            if (Math.max(...xs) - Math.min(...xs) > 60)
              shades.set(tone, Math.max(alpha, shades.get(tone) ?? 0));
          }
          return g;
        },
      });
      MOON_JAR.draw(g, NONE, 0, 0, 1, t, 0.4, true, goldTone(LOOK));
      return shades;
    };
    const seen = new Set<number>();
    let before = clouds(0.96);
    for (let t = 0.96 + 1 / 30; t < 1.8; t += 1 / 30) {
      const now = clouds(t);
      for (const [tone, alpha] of now) {
        seen.add(tone);
        expect(
          alpha - (before.get(tone) ?? 0),
          `${tone.toString(16)} at ${t.toFixed(2)} s`,
        ).toBeLessThan(0.25);
      }
      before = now;
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });

  it("are there for all 36, moving and still", () => {
    expect(mythicals).toHaveLength(36);
    for (const { id } of mythicals)
      for (const slot of SLOTS) {
        const under = recorder(),
          front = recorder();
        stillSkinPiece(slot, id)!.draw(under.g as never, front.g as never, {});
        // The moment held shows its fighter whole.
        expect(front.calls.length, `${id} ${slot}`).toBe(0);
        expect(under.calls.length + front.calls.length).toBeGreaterThan(20);
      }
  });

  // Every Void Knight: the sword's guard has a shape for each crest.
  it.each(
    mythicals
      .filter((s) => s.collection === "void" || s.champion === "voltkit")
      .flatMap((s) => SLOTS.map((slot) => [s.id, slot] as const)),
  )(
    "%s's %s stays clear of every name and health bar that shows",
    (id, slot) => {
      const scene = mythicScene(slot, SKIN_ART[id])!,
        { plate } =
          SCENES[id.endsWith("-goldmend") ? "goldmend" : "void"][slot];
      // Over the bars it stands only between its neighbours', and only while
      // its wearer's own name has gone (FxContext.showPlate).
      const over = (t: number, faintest: number) => {
        const { g, reach } = outlineRecorder(faintest);
        scene.draw(g as never, g as never, t, WORLD_ART.groundY, false);
        return reach(-1000, FLOOR - CEILING);
      };
      for (let t = 0; t <= scene.length; t += 1 / 30) {
        const { left, right } = over(t, LIGHT);
        expect(Math.max(left, right), `${t.toFixed(2)} s`).toBeLessThan(
          BESIDE - PLATE_HALF,
        );
        if ((plate?.(t) ?? 1) > 0.5)
          // The one fades as the other comes: only the last of it is left.
          expect(over(t, SHAPE), `${t.toFixed(2)} s`).toEqual({
            left: 0,
            right: 0,
          });
      }
    },
  );

  it.each(SLOTS)("the name is whole before and after an %s", (slot) => {
    for (const [id, scenes] of Object.entries(SCENES)) {
      const { length, plate } = scenes[slot];
      // The shortest a round's end is before the next countdown, and a
      // countdown before anyone can act.
      expect(length).toBeLessThan(
        slot === "entrance"
          ? RULES.countdown - 0.2
          : RITE_RULES.noneLeftSeconds - 0.2,
      );
      if (!plate) continue;
      expect([plate(0), plate(length)], id).toEqual([1, 1]);
      // It fades: never a jump between two frames.
      for (let t = 0; t < length; t += 1 / 60)
        expect(Math.abs(plate(t + 1 / 60) - plate(t))).toBeLessThan(0.2);
    }
  });

  it("a scene that began late goes as the fight begins, its wearer back", () => {
    const shown = (fighting: number) => {
      const r = recorder(),
        told = { wearer: 1, plate: 1 };
      playScene(
        {
          g: r.g,
          under: r.g,
          x: 0,
          y: 0,
          sc: 1,
          ambient: true,
          fighting,
          showWearer: (seen: number) => (told.wearer = seen),
          showPlate: (seen: number) => (told.plate = seen),
        } as never,
        { ...MOON_JAR, plate: () => 0 },
        0.7 / MOON_JAR.length,
        goldTone(LOOK),
      );
      return { ...told, ink: r.strongest() };
    };
    expect(shown(0)).toEqual({ wearer: 0, plate: 0, ink: 1 });
    const half = shown(0.125);
    expect(half.wearer).toBeCloseTo(0.5, 5);
    expect(half.plate).toBeCloseTo(0.5, 5);
    expect(half.ink).toBeCloseTo(0.5, 5);
    expect(shown(0.25)).toEqual({ wearer: 1, plate: 1, ink: 0 });
  });

  it("is drawn smaller from the floor it stands on, where a stage asks", () => {
    const foot = (sceneSize?: number) => {
      const { g, reach } = outlineRecorder(SHAPE);
      playScene(
        { g, under: g, x: 0, y: 0, sc: 1, ambient: true, sceneSize } as never,
        mythicScene("victory", SKIN_ART["voltkit-goldmend"])! as never,
        0.65,
        goldTone(LOOK),
      );
      return [reach(-1000, 1000).right, reach(FLOOR + 1, 1000).right];
    };
    const [wide, under] = foot(),
      [less, lessUnder] = foot(0.8);
    expect(less).toBeCloseTo(wide * 0.8, 0);
    expect([under, lessUnder]).toEqual([0, 0]);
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

  it("draws nothing over the fighters beside its own", () => {
    for (const id of ["voltkit-stormcrown", "voltkit-goldmend"])
      for (const slot of SLOTS) {
        const scene = mythicScene(slot, SKIN_ART[id])!,
          { g, reach } = outlineRecorder(SHAPE);
        for (let t = 0; t <= scene.length; t += 1 / 60)
          scene.draw(NONE, g as never, t, WORLD_ART.groundY, false);
        const { left, right } = reach(-1000, 1000);
        expect(Math.max(left, right), `${id} ${slot}`).toBeLessThan(
          BESIDE - FIGHTER_HALF,
        );
      }
  });

  it("no two Void Knights look the same", () => {
    const tones = mythicals
      .filter((s) => s.collection === "void")
      .map((s) => JSON.stringify(voidTone(SKIN_ART[s.id])));
    expect(new Set(tones).size).toBe(18);
  });
  it("forges a knight's swords of its armor's metal: iron for the two of fire, black steel for the rest", () => {
    const forged = CHAMPION_SKINS.filter(
      (s) =>
        s.collection === "void" && voidTone(SKIN_ART[s.id]!)!.metal === IRON,
    ).map((s) => s.id);
    expect(forged.sort()).toEqual([
      "cindrake-sunforged",
      "pyranda-harvest-moon",
    ]);
    expect(voidTone(SKIN_ART["voltkit-stormcrown"]!)!.metal).toBe(STEEL);
  });
  it("cuts marks made up for the game: no open bend, no stroke on another, no bare diamond", () => {
    // Every rune letter is a stave with something on it, a bend, or a bare
    // diamond (Laguz, Kaunan, Ingwaz).
    const turn = (a: Uv, b: Uv, c: Uv) =>
      (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const pieces = (stroke: Uv[]) =>
      stroke.slice(1).map((b, i): [Uv, Uv] => [stroke[i]!, b]);
    const overlap = ([a, b]: [Uv, Uv], [c, d]: [Uv, Uv]) =>
      [0, 1].every(
        (n) =>
          Math.max(Math.min(a[n]!, b[n]!), Math.min(c[n]!, d[n]!)) <=
          Math.min(Math.max(a[n]!, b[n]!), Math.max(c[n]!, d[n]!)),
      );
    const meet = ([a, b]: [Uv, Uv], [c, d]: [Uv, Uv]) =>
      overlap([a, b], [c, d]) &&
      turn(a, b, c) * turn(a, b, d) <= 0 &&
      turn(c, d, a) * turn(c, d, b) <= 0;
    MARKS.forEach((mark, n) => {
      expect(mark.length, `mark ${n}`).toBeGreaterThan(1);
      for (const stroke of mark)
        expect(
          stroke.length === 2 || String(stroke[0]) === String(stroke.at(-1)),
          `mark ${n}: straight or closed`,
        ).toBe(true);
      mark.forEach((one, i) => {
        for (const other of mark.slice(i + 1))
          expect(
            pieces(one).some((p) => pieces(other).some((q) => meet(p, q))),
            `mark ${n}: strokes apart`,
          ).toBe(false);
      });
    });
  });
});
