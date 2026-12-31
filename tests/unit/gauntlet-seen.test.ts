import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { REDRAWN } from "./redrawn-mythicals";

/**
 * Which way round a steel fist is (skins/tailored/armor/gauntlet.ts; owner,
 * 26 Dec 2026: a paw that holds something must not be the wrong way round).
 */
const fist = (
  id: CharacterId,
  skin: string,
  dir: "down" | "left" | "up",
  arm: "armL" | "armR",
  pose: "rest" | "raised" = "rest",
) =>
  creatureSvgRenderer(id, dir, "normal", { skin, stage: 1 }, false, pose)!(arm);
const fingers = (svg: string) => /id="[^"]*-finger0/.test(svg);
const knuckles = (svg: string) => /id="[^"]*-knuckle0/.test(svg);
const turned = (svg: string) =>
  /<g transform="[^"]*scale\(-1 1\)"><path [^>]*-fist\)"/.test(svg);

const ARMORED = REDRAWN.map(({ id, champion }) => ({
  skin: id,
  id: champion as CharacterId,
}));
describe("a gauntlet", () => {
  beforeAll(() => ARMORED.forEach(({ id }) => useRedesign(id, POLISHED[id]!)));
  afterAll(() => ARMORED.forEach(({ id }) => useRedesign(id, null)));
  const gloved = () =>
    ARMORED.filter(({ id, skin }) => fingers(fist(id, skin, "down", "armL")));

  it("closes its fingers toward the belly from the front, one hand the other's mirror", () => {
    expect(gloved().length).toBeGreaterThanOrEqual(9);
    for (const { id, skin } of gloved()) {
      expect(turned(fist(id, skin, "down", "armL")), skin).toBe(false);
      const other = fist(id, skin, "down", "armR");
      expect(fingers(other), skin).toBe(true);
      expect(turned(other), skin).toBe(true);
    }
  });
  it("shows the back of the near hand from the side, at rest and in a strike", () => {
    for (const { id, skin } of gloved())
      for (const pose of ["rest", "raised"] as const) {
        const near = fist(id, skin, "left", "armR", pose);
        expect(knuckles(near), `${skin} ${pose}`).toBe(true);
        expect(fingers(near), `${skin} ${pose}`).toBe(false);
      }
  });
  it("shows no fingertips from behind", () => {
    for (const { id, skin } of gloved())
      for (const arm of ["armL", "armR"] as const)
        expect(fingers(fist(id, skin, "up", arm)), `${skin} ${arm}`).toBe(
          false,
        );
  });
});
