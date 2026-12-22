import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  ULT_SLOT,
  type Ability,
  type CharacterId,
  type Zone,
} from "@arena/shared";
import {
  drawWindup,
  drawZone,
  playCast,
  playImpact,
} from "../../apps/client/src/skill-effects";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import { drawnMemory } from "../../apps/client/src/ultimate-fx/drawn-memory";
import { deep, fakeScene } from "./ultimate-scene";

const ultimate = (id: CharacterId) => CHARACTERS[id].skills[ULT_SLOT];
/** A zone of `ability` as the server makes one, `radius` wide. */
const zoneOf = (ability: Ability, radius: number, life: number): Zone => ({
  id: 1,
  owner: "me",
  x: 500,
  y: 400,
  radius,
  born: 0,
  until: life,
  nextTick: 0,
  ability,
  color: 0x88aaff,
});

describe("the raised ultimates draw the true edge", () => {
  // The Kindled pillar is 25% wider: the zone says so, the ability may not.
  for (const [id, wide] of [
    ["voltkit", 120],
    ["cindrake", 90],
    ["cindrake", 112.5],
    ["auralynx", 180],
    ["auralynx", 60],
    ["duskveil", 50],
    ["pyranda", 115],
    // Under the rite that widens each blast.
    ["pyranda", 149.5],
  ] as const)
    for (const reduced of [false, true])
      it(`${id}, ${wide} wide${reduced ? ", less motion" : ""}`, () => {
        const ability = ultimate(id),
          { scene, graphics, widths } = fakeScene({ held: true }),
          z = zoneOf(ability, wide, ability.duration || 0.6);
        for (const progress of [0.02, 0.05, 0.5]) {
          widths.length = 0;
          drawZone(graphics(), z, progress, progress * 1000, reduced);
          expect(Math.max(...widths)).toBeCloseTo(2 * wide, 5);
        }
        expect(scene).toBeTruthy();
      });

  it("shadopus: the half circle it takes from, and where they land", () => {
    const ability = { ...ultimate("shadopus"), range: 250 },
      { scene, graphics, widths, arcs } = fakeScene();
    drawWindup(graphics(), ability, 500, 400, 0, 700, 400, 0x7b5be0, 0.5, 9);
    expect(Math.max(...arcs)).toBeCloseTo(250, 5);
    arcs.length = 0;
    playCast(scene, ability, 500, 400, 0, 0x7b5be0, false);
    expect(Math.max(...arcs)).toBeCloseTo(250, 5);
    widths.length = 0;
    playImpact(scene, ability, 500, 400, 0x7b5be0, false);
    expect(Math.max(...widths)).toBeCloseTo(2 * ability.explosion!, 5);
  });

  it("shadopus: its arms walk with the ink and the caster", () => {
    /** Where each ellipse of it is, the caster moving `step` a frame. */
    const drawn = (step: number) => {
      const { scene, ellipses } = fakeScene(),
        // One point, moved in place, as a scene may keep it.
        caster = { x: 500, y: 400 };
      let asked = 0;
      const at = () => {
        if (asked++) caster.y += step;
        return caster;
      };
      const ability = ultimate("shadopus");
      playCast(scene, ability, 500, 400, 0, 0x7b5be0, false, at);
      return ellipses.map(([, y]) => y);
    };
    const still = drawn(0),
      moved = drawn(100).map((y, i) => Math.round(y - still[i]));
    // Frame by frame, all of it has gone as far as the caster: no part lags.
    expect(moved.length).toBeGreaterThan(20);
    expect(Math.max(...moved)).toBeGreaterThanOrEqual(100);
    expect(moved).toEqual([...moved].sort((p, q) => p - q));
  });

  for (const wide of [190, 250])
    it(`tidefin: both sides of a lane ${2 * wide} wide`, () => {
      const ability = { ...ultimate("tidefin"), radius: wide },
        { graphics, lines } = fakeScene({ held: true }),
        z = { ...zoneOf(ability, wide, 2.3), angle: 0 },
        // How far off its middle the lines along the lane run.
        sides = () => {
          const along = lines.filter(
            ([x0, y0, x1, y1]) => Math.abs(x1 - x0) > 100 && y0 === y1,
          );
          return [
            Math.min(...along.map((l) => l[1])),
            Math.max(...along.map((l) => l[1])),
          ];
        };
      drawWindup(graphics(), ability, 500, 400, 0, 700, 400, 0x4fc3f7, 0.5, 9);
      expect(sides()).toEqual([400 - wide, 400 + wide]);
      lines.length = 0;
      drawZone(graphics(), z, 0.3, 700, false);
      expect(sides()).toEqual([400 - wide, 400 + wide]);
    });

  it("pangrove: the blades' reach while they turn, then the burst", () => {
    const ability = ultimate("pangrove"),
      { scene, widths } = fakeScene(),
      blades = [0, 2, 4].map((angle) => ({ x: 600, y: 400, angle }));
    for (const left of [2.4, 1, 0.05]) {
      widths.length = 0;
      drawLeafStorm(scene, "me", 500, 400, blades, ability, left, false);
      const reach = ability.radius + ability.cyclone!.blade;
      expect(Math.max(...widths)).toBeCloseTo(2 * reach, 5);
    }
    widths.length = 0;
    playImpact(scene, ability, 500, 400, 0x7fd36b, false);
    expect(Math.max(...widths)).toBeCloseTo(2 * ability.explosion!, 5);
  });

  it("pyranda: every blast is marked before the first burr falls", () => {
    const ability = ultimate("pyranda"),
      { graphics, widths } = fakeScene();
    drawWindup(graphics(), ability, 500, 400, 0, 700, 400, 0xff8a3d, 0.02, 9);
    const marks = widths.filter(
      (w) => Math.abs(w - 2 * ability.explosion!) < 0.01,
    );
    // Its line and the ink under it.
    expect(marks.length).toBe(2 * ability.count!);
  });
});

describe("what is remembered of a zone", () => {
  it("finishes once, in the first frame it is not drawn", () => {
    const watches: ((t: { getValue(): number }) => void)[] = [],
      scene = deep({
        tweens: {
          addCounter: (c: { onUpdate: (typeof watches)[number] }) =>
            watches.push(c.onUpdate),
        },
      }),
      frame = () => watches.forEach((w) => w({ getValue: () => 0.5 }));
    let begun = 0,
      gone = 0;
    const memory = drawnMemory(
      (z: { id: number }) => String(z.id),
      () => ++begun,
      () => gone++,
    );
    for (let i = 0; i < 5; i++) {
      memory.of(scene, { id: 7 });
      frame();
    }
    expect([begun, gone]).toEqual([1, 0]);
    frame();
    expect(gone).toBe(1);
    frame();
    expect(gone).toBe(1);
    // The next match counts its zones from the start again.
    memory.of(scene, { id: 7 });
    expect(begun).toBe(2);
  });
});
