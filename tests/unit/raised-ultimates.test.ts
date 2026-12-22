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
  ] as const)
    for (const reduced of [false, true])
      it(`${id}, ${wide} wide${reduced ? ", less motion" : ""}`, () => {
        const ability = ultimate(id),
          { scene, graphics, widths } = fakeScene(),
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
