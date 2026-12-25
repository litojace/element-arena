import { huskQuarter } from "../../apps/client/src/ultimate-fx/burr";
import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { CRYSTAL_CAGE } from "../../apps/client/src/ultimate-fx/crystal-cage";
import { mazeWindup } from "../../apps/client/src/ultimate-fx/mind-maze";
import { drawMountain } from "../../apps/client/src/ultimate-fx/mountain-wake";
import { lanceWindup } from "../../apps/client/src/ultimate-fx/skyline-lance";
import { holdSunlink } from "../../apps/client/src/ultimate-fx/sunlink";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import { whiteoutWindup } from "../../apps/client/src/ultimate-fx/whiteout";
import { fxFor } from "../../apps/client/src/fx-engine";
import { skyOver } from "../../apps/client/src/fx-kits";
import {
  LAST_HOP,
  ROLLS,
} from "../../apps/client/src/ultimate-fx/chestnut-storm";
import { thornVine } from "../../apps/client/src/ultimate-fx/overgrowth";
import { drawWindup, drawZone } from "../../apps/client/src/skill-effects";
import { fakeScene } from "./ultimate-scene";

const ultimate = (id: "mystowl" | "glacelle" | "auralynx" | "halcyra") =>
  CHARACTERS[id].skills[ULT_SLOT]!;

/** Nothing an ultimate draws may pop on, pop off or be drawn twice. */
describe("ultimates' small parts", () => {
  it.each([
    ["mystowl", mazeWindup],
    ["glacelle", whiteoutWindup],
  ] as const)("bring %s's warning in over a few frames", (id, windup) => {
    const strongest = (k: number) => {
      const { graphics, strengths } = fakeScene({ held: true });
      windup(graphics(), ultimate(id), 400, 300, 0, 500, 300, 0x9966ff, k, 0);
      return Math.max(...strengths);
    };
    expect(strongest(0.03)).toBeLessThan(0.75);
    // And it is all there early on: the player must read it.
    expect(strongest(0.2)).toBeGreaterThan(0.9);
  });

  it("leave Terradon's slabs falling once, not standing over themselves", () => {
    const shapes = (standing: boolean) => {
      const { scene, outlines } = fakeScene({ held: true });
      drawMountain(scene, {
        ...{ id: "t", x: 400, feetY: 300, size: 1, age: 3 },
        ...{ standing, stood: 1, walking: false, alpha: 1 },
      });
      return outlines.length;
    };
    expect(shapes(false)).toBe(shapes(true));
  });

  it("join the two halves of Auralynx's crack", () => {
    const { graphics, scene } = fakeScene(),
      halves: { x: number; y: number }[][] = [],
      floor = fxFor(scene).floorSolid as any;
    Object.defineProperty(fxFor(scene), "floorSolid", {
      value: new Proxy(floor, {
        get:
          (_t, key) =>
          (...a: any[]) => {
            if (key === "strokePoints") halves.push(a[0]);
            floor[key](...a);
            return fxFor(scene).floorSolid;
          },
      }),
    });
    const a = ultimate("auralynx");
    CRYSTAL_CAGE.windup(graphics(), a, 400, 300, 0, 0, 0, 0x9966ff, 1);
    const [one, other] = halves
      .filter((h) => h.length > 20 && h.length < 30)
      .filter((_, i) => i % 3 === 0);
    for (const end of [0, -1])
      expect(
        Math.hypot(
          one!.at(end)!.x - other!.at(end)!.x,
          one!.at(end)!.y - other!.at(end)!.y,
        ),
      ).toBeLessThan(0.01);
  });

  it("start Halcyra's lance in the hand, not as a stub behind it", () => {
    const { graphics, outlines } = fakeScene({ held: true });
    lanceWindup(
      graphics(),
      ultimate("halcyra"),
      400,
      300,
      0,
      0,
      0,
      0x4a90d9,
      0.04,
      0,
    );
    // The first shape on a stand after the wings is the shaft's ink.
    const bars = outlines.filter(
      (o) => o.length === 4 && Math.abs(o[0]!.y - o[1]!.y) > 5,
    );
    for (const bar of bars)
      expect(Math.min(...bar.map((p) => Math.abs(p.x - 400)))).toBeLessThan(10);
  });

  it("let the roll of Sunbara's ribbon run out, not pop off", () => {
    const { scene, circles } = fakeScene(),
      fx = fxFor(scene),
      ends = { x: 200, y: 300, tx: 600, ty: 300 },
      held = () => {
        circles.length = 0;
        holdSunlink(scene, "s", ends);
        return circles
          .filter(([x, y]) => Math.hypot(x! - 562, y! - 320) < 12)
          .map(([, , wide]) => wide!);
      };
    held();
    fx.time += 310;
    expect(Math.max(0, ...held()), "just before it is out").toBeLessThan(4);
  });

  it("let Voltkit's rain out under the cloud, not over its belly", () => {
    const { scene, graphics, lines, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      ability = CHARACTERS.voltkit.skills[ULT_SLOT],
      storm = { x: 500, y: 400, radius: 0, born: 0, until: 9, nextTick: 0 };
    for (let t = 0; t < 1200; t += 16) {
      fx.time += 16;
      THUNDERSTORM.zone(
        graphics(),
        { ...storm, id: 1, owner: "me", ability, color: 0xffd02e },
        0,
      );
      runFrame(16);
    }
    const drops = lines.filter(
      ([x0, y0, x1, y1]) => Math.abs((x0! - x1!) / (y0! - y1!) - 4 / 34) < 1e-6,
    );
    expect(drops.length).toBeGreaterThan(100);
    const belly = skyOver(scene, 400, 270, 165) + 18;
    expect(Math.min(...drops.map(([, , , top]) => top!))).toBeGreaterThan(
      belly - 0.01,
    );
  });

  it("hold Cindrake's sun as strong as its cast left it", () => {
    const ability = CHARACTERS.cindrake.skills[ULT_SLOT],
      { scene, graphics, strengths } = fakeScene({ held: true });
    drawWindup(graphics(), ability, 0, 300, 0, 400, 300, 0xff6a1c, 1, 0);
    const cast = Math.max(...strengths.splice(0));
    fxFor(scene).time += 16;
    drawZone(
      graphics(),
      {
        ...{ id: 3, owner: "me", x: 400, y: 300, radius: 90, born: 0 },
        ...{ until: ability.duration, nextTick: 0, ability, color: 0xff6a1c },
      },
      0.001,
      0,
      false,
    );
    expect(Math.max(...strengths)).toBe(cast);
  });

  it("draw Mossloth's vines out to a point", () => {
    const { graphics, outlines } = fakeScene();
    thornVine(graphics(), { x: 400, y: 300 }, 40, 74, 1, 1);
    expect(outlines.length, "its ink, its stem and the light on it").toBe(3);
    // Out along its one side and back along the other: they meet at its tip.
    for (const side of outlines) {
      const tip = side[side.length / 2 - 1],
        back = side[side.length / 2];
      expect(Math.hypot(tip.x - back.x, tip.y - back.y)).toBeCloseTo(0);
    }
  });

  it("lay Pyranda's last two nuts beside each other", () => {
    const { step } = CHARACTERS.pyranda.skills[ULT_SLOT].creep!,
      before = (ROLLS - 1) * step,
      last = ROLLS * LAST_HOP;
    expect(last - before, "a nut is 24 wide").toBeGreaterThan(30);
  });

  it("never thin a quarter of Pyranda's husk to a line as it turns", () => {
    const across = (shape: { x: number; y: number }[]) =>
      Math.abs(
        shape.reduce((sum, p, i) => {
          const q = shape[(i + 1) % shape.length];
          return sum + p.x * q.y - q.x * p.y;
        }, 0) / 2,
      ) / 40;
    for (let tilt = 0.05; tilt < 1.5; tilt += 0.05) {
      const { graphics, outlines } = fakeScene();
      huskQuarter(graphics(), 400, 300, 40, Math.PI / 4, tilt, 0, 1);
      expect(
        Math.max(...outlines.map(across)),
        `how wide it is, tilted ${tilt.toFixed(2)}`,
      ).toBeGreaterThan(6);
    }
  });
});
