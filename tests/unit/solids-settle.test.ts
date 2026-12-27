import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { landslideBreaks } from "../../apps/client/src/ultimate-fx/landslide";
import { electromagnet } from "../../apps/client/src/ultimate-fx/electromagnet";
import { moonLands } from "../../apps/client/src/ultimate-fx/full-moon";
import { gardenPictures } from "../../apps/client/src/ultimate-fx/garden-pictures";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { KRAKEN_GRASP } from "../../apps/client/src/ultimate-fx/kraken-grasp";
import {
  gardenSnap,
  goingUnder,
} from "../../apps/client/src/ultimate-fx/overgrowth";
import { settling } from "../../apps/client/src/ultimate-fx/settling";
import { holdSunlink } from "../../apps/client/src/ultimate-fx/sunlink";
import { whiteout } from "../../apps/client/src/ultimate-fx/whiteout";
import { fakeScene } from "./ultimate-scene";

/**
 * What stands on the floor leaves by settling and fading at its own width: the
 * rims of Landslide and of Whiteout used to end as a ring of specks (26 Dec).
 */
const ultimate = (
  id:
    | "wombolder"
    | "glacelle"
    | "astrabun"
    | "shadopus"
    | "coilemur"
    | "mossloth",
) => CHARACTERS[id].skills[ULT_SLOT]!;
/** The widest shape standing on the floor while `draw` runs. */
function standing(scene: Parameters<typeof fxFor>[0]) {
  const { graphics, outlines } = fakeScene(),
    fx = fxFor(scene);
  fx.stand = () => graphics();
  return (draw: () => void) => {
    outlines.length = 0;
    draw();
    return Math.max(
      0,
      ...outlines.map((o) => {
        const xs = o.map((p) => p.x);
        return Math.max(...xs) - Math.min(...xs);
      }),
    );
  };
}

describe("what is solid", () => {
  it("keeps a good part of its height for as long as it is seen", () => {
    expect(settling(1)).toEqual({ height: 1, alpha: 1 });
    expect(settling(0).alpha).toBe(0);
    for (let left = 1; left > 0; left -= 0.02)
      expect(settling(left).height, `${left}`).toBeGreaterThanOrEqual(0.6);
  });

  it("goes at its own width: the rim Landslide throws up", () => {
    const { scene } = fakeScene(),
      widest = standing(scene),
      at = (k: number) =>
        widest(() =>
          landslideBreaks(
            scene,
            ultimate("wombolder"),
            500,
            400,
            0,
            (_ms, draw) => draw(k),
          ),
        ),
      whole = at(0.5);
    expect(whole).toBeGreaterThan(40);
    for (let k = 0.5; k < 1; k += 0.02) {
      const wide = at(k);
      if (wide) expect(wide, `at ${k}`).toBeGreaterThan(0.95 * whole);
    }
    expect(at(1)).toBe(0);
  });

  it("goes at its own width: the drifts round Whiteout", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      ability = ultimate("glacelle"),
      widest = standing(scene),
      fx = fxFor(scene),
      zone = {
        ...{ id: 1, owner: "me", x: 500, y: 400, radius: ability.radius },
        ...{ born: 0, until: 9, nextTick: 0, ability, color: 0x9adcff },
      };
    whiteout(graphics(), zone, 0);
    fx.time += 2500;
    const whole = widest(() => whiteout(graphics(), zone, 0));
    expect(whole).toBeGreaterThan(40);
    let seen = 0;
    for (let i = 0; i < 70; i++) {
      fx.time += 1000 / 60;
      const wide = widest(() => drawLetGo(scene));
      if (!wide) continue;
      seen++;
      expect(wide, `frame ${i}`).toBeGreaterThan(0.95 * whole);
    }
    expect(seen).toBeGreaterThan(20);
    expect(seen).toBeLessThan(60);
  });

  /** Each shape seen while `draw` runs that is one of `corners`: how wide. */
  const seenBy = (scene: ReturnType<typeof fakeScene>, corners: number[]) => {
    const { outlines } = scene;
    return (draw: () => void) => {
      outlines.length = 0;
      draw();
      return outlines
        .filter((o) => corners.includes(o.length))
        .map((o) => {
          const xs = o.map((p) => p.x);
          return Math.max(...xs) - Math.min(...xs);
        });
    };
  };

  it("fades as it goes under, never a ball at its feet: Full Moon", () => {
    const fake = fakeScene(),
      ability = { ...ultimate("astrabun"), cast: 0.1 },
      // Its disc and what is drawn round it in one line.
      discs = seenBy(fake, [49]),
      at = (k: number) =>
        discs(() =>
          moonLands(fake.scene, ability, 500, 400, 0xffe9b0, (_ms, draw) =>
            draw(k),
          ),
        )[0];
    expect(at(0.3)).toBeGreaterThan(1.5 * ability.radius);
    for (let k = 0.3; k < 1; k += 0.02)
      expect(at(k) ?? Infinity, `at ${k}`).toBeGreaterThan(
        0.9 * ability.radius,
      );
    expect(at(0.95)).toBeUndefined();
  });

  it("soaks away where it lies, never pulled in to a speck: Kraken's ink", () => {
    const fake = fakeScene(),
      ability = ultimate("shadopus"),
      // Its shore: both sides of 44 steps.
      shores = seenBy(fake, [90]),
      at = (k: number) =>
        shores(() =>
          KRAKEN_GRASP.cast(
            fake.scene,
            ability,
            500,
            400,
            0,
            0x7b5be0,
            (_ms, draw) => draw(k),
          ),
        )[0],
      whole = at(0.3)!;
    expect(whole).toBeGreaterThan(ability.range / 2);
    for (let k = 0.3; k < 1; k += 0.01)
      expect(at(k) ?? Infinity, `at ${k}`).toBeGreaterThan(0.65 * whole);
    expect(at(1)).toBeUndefined();
  });

  it("fades at its own size: the drops off the ink where they land", () => {
    const fake = fakeScene(),
      ability = ultimate("shadopus"),
      // Each drop is that much higher than it is wide.
      drops = (k: number) => {
        fake.ellipses.length = 0;
        KRAKEN_GRASP.impact(fake.scene, ability, 500, 400, 0, (_ms, draw) =>
          draw(k),
        );
        return fake.ellipses.filter(
          ([, , wide, high]) => Math.abs(high! / wide! - 1.15) < 0.001,
        );
      };
    expect(drops(0.2).length).toBeGreaterThan(10);
    for (let k = 0.05; k < 1; k += 0.01)
      for (const [, , wide] of drops(k))
        expect(wide, `at ${k}`).toBeGreaterThanOrEqual(6);
    expect(drops(0.6)).toEqual([]);
  });

  it("falls and fades at its own size: the scrap off Electromagnet", () => {
    const fake = fakeScene({ held: true }),
      { scene, graphics } = fake,
      fx = fxFor(scene),
      ability = ultimate("coilemur"),
      zone = {
        ...{ id: 1, owner: "me", x: 500, y: 400, radius: ability.radius },
        ...{ born: 0, until: 9, nextTick: 0, ability, color: 0xff9a4e },
      },
      // Its cogs, each its ink and its brass.
      scrap = seenBy(fake, [16]);
    electromagnet(graphics(), zone);
    fx.time += 1500;
    electromagnet(graphics(), zone);
    let seen = 0;
    for (let i = 0; i < 70; i++) {
      fx.time += 1000 / 60;
      for (const wide of scrap(() => drawLetGo(scene))) {
        seen++;
        expect(wide, `frame ${i}`).toBeGreaterThan(10);
      }
    }
    expect(seen).toBeGreaterThan(30);
  });

  it("fades wide open, never shut to a coin: the sunflower of Sunlink", () => {
    const { scene, ellipses } = fakeScene({ held: true }),
      fx = fxFor(scene),
      ends = { x: 400, y: 400, tx: 700, ty: 400 };
    for (let i = 0; i < 40; i++) {
      fx.time += 1000 / 60;
      holdSunlink(scene, "me", ends);
    }
    // Its shade on the floor is as wide as it is, and the first it draws.
    const whole = ellipses.at(-4)![2]!;
    let seen = 0;
    for (let i = 0; i < 40; i++) {
      ellipses.length = 0;
      fx.time += 1000 / 60;
      drawLetGo(scene);
      if (!ellipses.length) continue;
      seen++;
      expect(ellipses.at(-4)![2], `frame ${i}`).toBeCloseTo(whole);
    }
    expect(seen).toBeGreaterThan(15);
    expect(seen).toBeLessThan(30);
  });

  it("settles and fades at its own width: the hedge of Overgrowth", () => {
    const { scene } = fakeScene(),
      put = vi.spyOn(gardenPictures, "put"),
      at = (k: number) => {
        put.mockClear();
        gardenSnap(scene, ultimate("mossloth"), 500, 400, 0, (_ms, draw) =>
          draw(k),
        );
        return put.mock.calls.find(([, name]) => name === "clump 0")?.[4];
      },
      whole = at(0)!;
    for (let k = 0; k < 0.35; k += 0.01) {
      const now = at(k)!;
      if (!now.alpha) continue;
      expect(now.wider, `at ${k}`).toBe(whole.wider);
      expect(now.higher, `at ${k}`).toBeGreaterThan(0.6 * whole.higher!);
    }
    expect(at(0.35)!.alpha).toBe(0);
    put.mockRestore();
  });

  it("fades while it is a vine, never a twig: the thorns of Overgrowth", () => {
    for (let k = 0; k <= 1; k += 0.01) {
      const { up, alpha } = goingUnder(k);
      if (alpha > 0.5) expect(up, `at ${k}`).toBeGreaterThan(0.5);
      if (up < 0.3) expect(alpha, `at ${k}`).toBe(0);
    }
  });
});
