import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { ringOrbit } from "../../apps/client/src/pets/mythic/nebula-rings";
import {
  petLayers,
  PET_VIEWS,
  type PetLayerName,
  type PetView,
} from "../../apps/client/src/pets/pet-art";
import { allAsVersion1Draws, asVersion1Draws } from "./pet-cast";

// Mythical pets' own parts (docs/pets/mythic.md): a ring round something
// has its far half behind and its near half in front, from every side
// (CLAUDE.md, "Layer each piece by where it really is in each view").

const layers = (id: string, view: PetView) =>
  petLayers(PET_SKIN_BY_ID[id]!, "t", view).layers;
const layer = (id: string, view: PetView, name: PetLayerName) =>
  layers(id, view)
    .filter(([n]) => n === name)
    .map(([, svg]) => svg)
    .join("");
/** The ring halves kit.ts draws, each saying which it is. */
const FAR = /data-half="far"/;
const NEAR = /data-half="near"/;

describe("World Seed's halo round its canopy", () => {
  allAsVersion1Draws();
  it.each(PET_VIEWS)("is behind the canopy far, in front near (%s)", (view) => {
    const id = "pet-sproutling-worldseed";
    const names = layers(id, view).map(([n]) => n);
    // Far half on the first layer, near half on the last; the canopy between.
    expect(names[0]).toBe("accBack");
    expect(names.at(-1)).toBe("accTop");
    expect(names.indexOf("top")).toBeGreaterThan(0);
    expect(layer(id, view, "accBack")).toMatch(FAR);
    expect(layer(id, view, "accBack")).not.toMatch(NEAR);
    expect(layer(id, view, "accTop")).toMatch(NEAR);
    expect(layer(id, view, "accTop")).not.toMatch(FAR);
  });
});

describe("Nebula Shell's ring round its shell", () => {
  it.each(PET_VIEWS)("is under the shell far, over it near (%s)", (view) => {
    const body = layer("pet-shellkin-nebula", view, "body");
    const shell = body.indexOf("<clipPath");
    const far = body.search(FAR),
      near = body.search(NEAR);
    expect(far, "far half").toBeGreaterThan(-1);
    expect(far, "far half before the shell").toBeLessThan(shell);
    expect(near, "near half after the shell").toBeGreaterThan(shell);
  });
  it.each(PET_VIEWS)(
    "is left out of the parts a canvas draws it live round (%s)",
    (view) => {
      // (mythic-fx.ts `orbit` sprites draw it there, glowing.)
      const live = petLayers(
        PET_SKIN_BY_ID["pet-shellkin-nebula"]!,
        "t",
        view,
        {
          live: true,
        },
      )
        .layers.filter(([n]) => n === "body")
        .map(([, svg]) => svg)
        .join("");
      expect(live).not.toMatch(FAR);
      expect(live).not.toMatch(NEAR);
    },
  );
});

describe("a ring in halves is seamless (owner, 15 Dec)", () => {
  // "2 đầu corner nhìn như bị gãy chấp nối lại với nhau": its far half
  // reaches past its ends under its near half (no hairline where two ends
  // meet), and a see-through pen is drawn whole, once (no doubled light).
  const starts = (svg: string, half: "far" | "near") =>
    [
      ...svg.matchAll(
        new RegExp(`data-half="${half}" d="M(-?[\\d.]+) (-?[\\d.]+)`, "g"),
      ),
    ].map((m) => Number(m[2]));
  it("its far half starts below its end, its near half's light pens above it", () => {
    for (const view of PET_VIEWS) {
      const { cy } = ringOrbit(view);
      const body = layer("pet-shellkin-nebula", view, "body");
      const far = starts(body, "far"),
        near = starts(body, "near");
      expect(far.length, view).toBe(3);
      // (Its paths are drawn before their turn: its ends at its middle's y.)
      for (const y of far) expect(y, `${view} far`).toBeGreaterThan(cy);
      // Its edge ends at its end; its band and core reach on past it.
      expect(near[0], `${view} near edge`).toBeCloseTo(cy, 1);
      expect(near[1]!, `${view} near band`).toBeLessThan(cy);
      expect(near[2]!, `${view} near core`).toBeLessThan(near[1]!);
    }
  });
  it("see-through pens are whole ellipses, never halves", () => {
    asVersion1Draws();
    for (const [id, name] of [
      ["pet-shellkin-nebula", "body"],
      ["pet-sproutling-worldseed", "accBack"],
    ] as const)
      for (const view of PET_VIEWS) {
        const svg = layers(id, view)
          .map(([, s]) => s)
          .join("");
        for (const m of svg.matchAll(
          /<path d="M[^"]* A [^"]*"[^>]*opacity="[^"]*"[^>]*>/g,
        ))
          // (Only a short glint along the near half, its ends round.)
          expect(m[0], `${id} ${view}`).toMatch(/stroke-linecap="round"/);
        expect(layer(id, view, name), `${id} ${view}`).toMatch(/<ellipse /);
      }
  });
});

describe("Void Howler's horns", () => {
  it("are its own, not Dragonling's, and its far horn is behind its head", () => {
    asVersion1Draws();
    expect(
      PET_SKIN_BY_ID["pet-quillpup-voidhowler"]!.accessory,
    ).toBeUndefined();
    for (const view of ["front3q", "side"] as PetView[])
      expect(layer("pet-quillpup-voidhowler", view, "accBack"), view).toContain(
        "horn",
      );
  });
});
