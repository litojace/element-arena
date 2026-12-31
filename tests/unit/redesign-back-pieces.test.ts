import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { partsFor } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureLayers,
  creatureParts,
  creatureSvgRenderer,
  frontPartOrder,
} from "../../apps/client/src/creature-design";
import {
  previewUntailored,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import { drawClassic } from "./classic-cast";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

/** Lumoth's cape from before, once its new drawing is what the game shows. */
const capeFromBefore = (shown: boolean) => {
  if (tailoredSkins().includes("lumoth-starweaver"))
    previewUntailored("lumoth-starweaver", shown);
};
const redraw = (id: CharacterId) => useRedesign(id, POLISHED[id]!);
afterEach(() => {
  for (const id of ["mystowl", "lumoth", "terradon"] as const)
    useRedesign(id, null);
  capeFromBefore(false);
});

describe("a redesigned champion's back pieces and its own wings", () => {
  it("Mystowl's cape and pack are behind its folded wings from the front", () => {
    expect(frontPartOrder("mystowl")).toBe(creatureParts);
    redraw("mystowl");
    const order = frontPartOrder("mystowl");
    expect([...order].sort()).toEqual([...creatureParts].sort());
    expect(order.indexOf("backpiece")).toBeLessThan(order.indexOf("wings"));
    // The battle rig stacks its images in this order from the start.
    const rig = partsFor("mystowl");
    expect(rig.indexOf("backpiece")).toBeLessThan(rig.indexOf("wings"));
    const svg = creatureSvgRenderer("mystowl", "down", "normal", {
      skin: "mystowl-oracle",
      stage: 3,
    })();
    expect(svg.indexOf("fighter-backpiece")).toBeGreaterThan(-1);
    expect(svg.indexOf("fighter-backpiece")).toBeLessThan(
      svg.indexOf("fighter-wings"),
    );
  });

  it("a hanging arm comes out from under the torso in front, and nothing else moves", () => {
    expect(frontPartOrder("lumoth")).toBe(creatureParts);
    redraw("lumoth");
    const order = frontPartOrder("lumoth");
    for (const arm of ["armL", "armR"] as const)
      expect(order.indexOf(arm)).toBeLessThan(order.indexOf("body"));
    const others = (parts: readonly string[]) =>
      parts.filter((part) => !part.startsWith("arm"));
    expect(others(order)).toEqual(others(creatureParts));
  });

  it.each(["down", "left", "right", "up"] as const)(
    "Lumoth's cape hangs behind its wings but from behind: %s",
    (dir) => {
      redraw("lumoth");
      capeFromBefore(true);
      const bare = creatureLayers("lumoth", dir, "normal").layers.wings;
      const own = /<path [^>]*d="([^"]+)"/.exec(bare)![1];
      const { wings } = creatureLayers("lumoth", dir, "normal", {
        skin: "lumoth-starweaver",
        stage: 2,
      }).layers;
      const cape = wings.indexOf("skin-awakening"),
        wing = wings.indexOf(own);
      expect(Math.min(cape, wing)).toBeGreaterThan(-1);
      if (dir === "up") expect(cape).toBeGreaterThan(wing);
      else expect(cape).toBeLessThan(wing);
    },
  );
});

describe("the sword on a redesigned Terradon's back", () => {
  it.each(["down", "left", "up"] as const)(
    "has an outlined blade: %s",
    (dir) => {
      redraw("terradon");
      // As it was: its tailored costume has the sword in its paw.
      previewUntailored("terradon-hon-viet", true);
      const { layers } = creatureLayers("terradon", dir, "normal", {
        skin: "terradon-hon-viet",
        stage: 1,
      });
      previewUntailored("terradon-hon-viet", false);
      const blade = [
        ...`${layers.body}${layers.backpiece}${layers.scarf}`.matchAll(
          /<path [^>]*#cfe8ff[^>]*>/g,
        ),
      ].map(([tag]) => tag);
      expect(blade.some((tag) => tag.includes('fill="#cfe8ff"'))).toBe(true);
      expect(
        blade.every((tag) => !tag.includes('stroke="#cfe8ff"')),
        "a bare pale line",
      ).toBe(true);
    },
  );
});
