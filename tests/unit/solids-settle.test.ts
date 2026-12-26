import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { landslideBreaks } from "../../apps/client/src/ultimate-fx/landslide";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { settling } from "../../apps/client/src/ultimate-fx/settling";
import { whiteout } from "../../apps/client/src/ultimate-fx/whiteout";
import { fakeScene } from "./ultimate-scene";

/**
 * What stands on the floor leaves by settling and fading at its own width: the
 * rims of Landslide and of Whiteout used to end as a ring of specks (26 Dec).
 */
const ultimate = (id: "wombolder" | "glacelle") =>
  CHARACTERS[id].skills[ULT_SLOT]!;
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
      expect(settling(left).height, `${left}`).toBeGreaterThanOrEqual(0.4);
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
});
