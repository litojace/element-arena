import type { CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { partsFor } from "../../apps/client/src/animation/assets";
import {
  creatureLayers,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { frontPartOrder } from "../../apps/client/src/art/creature-part-order";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { mainShape, shapesOf } from "../../apps/client/src/skins/svg-points";
import {
  offerWaiting,
  WAITING,
} from "../../apps/client/src/skins/tailored/waiting";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { GROUPS } from "../../scripts/costumes-2-0/groups";
import { isMythical, REDRAWN } from "./redrawn-mythicals";

/**
 * What every Mythical drawn anew for 2.0 keeps to: the rules its pieces from
 * before were held to, read off the new drawing. In pixels, the visual suite
 * looks at the same skins: face-clear (no piece on the face: a shoulder's
 * spike, a collar), rig-crops (nothing cut off) and pattern-marks.
 */
const VIEWS = ["down", "left", "right", "up"] as const,
  STAGES = [1, 2, 3] as const,
  WORN = 'class="skin-accessory skin-tailored"',
  HALO = "data-halo";
type View = (typeof VIEWS)[number];

const layersOf = (skin: string, dir: View, stage: number) =>
  creatureLayers(champion(skin), dir, "normal", { skin, stage }).layers;
const champion = (skin: string) =>
  skin.slice(0, skin.indexOf("-")) as CharacterId;
const orderOf = (id: CharacterId, dir: View) =>
  dir === "down" ? frontPartOrder(id) : profilePartOrder(dir, id);
/** The box round some shapes on the canvas: [left, top, right, bottom]. */
const boxOf = (shapes: [number, number][][]) => {
  const at = (axis: 0 | 1) => shapes.flat().map((p) => p[axis]);
  return [
    Math.min(...at(0)),
    Math.min(...at(1)),
    Math.max(...at(0)),
    Math.max(...at(1)),
  ] as const;
};
/** A drawing without what a piece draws inside its own outline (`k.form`'s
 * numbered clips): that shows only there, however far its points reach. */
const unclipped = (svg: string) => {
  const hidden: boolean[] = [];
  return svg.replace(/<defs>.*?<\/defs>/gs, "").replace(/<[^>]+>/g, (tag) => {
    const inside = hidden.at(-1) ?? false,
      clipped = inside || /clip-path="url\(#[^)]*clip\d/.test(tag);
    if (tag === "</g>") hidden.pop();
    else if (tag.startsWith("<g")) hidden.push(clipped);
    else if (clipped) return "";
    return tag;
  });
};
type Box = ReturnType<typeof boxOf>;
/** Half a halo's ink line and the outline of the piece beside it. */
const INKED = 4;
/** Round a halo: its two arcs are read as far as their radii reach from their
 * ends, which is twice as wide as the ring is. */
const haloBox = (svg: string): Box => {
  const [left, top, right, bottom] = boxOf([mainShape(svg)!]),
    over = (right - left) / 4;
  return [left + over - INKED, top, right - over + INKED, bottom];
};
const meets = (a: Box, b: Box) =>
  a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const all = (layers: Record<CreaturePart, string>) =>
  Object.values(layers).join("");

/** The mark of the "runes" pattern (pattern-marks.ts `runeMark`), as it is
 * laid on a champion: its dark edge. */
const RUNE_PRINT = /stroke="#14101f" stroke-width="3\.3"/;

// The ones waiting for a yes are held to the same: the game's skins first.
const SKINS = [
  ...REDRAWN.map(({ id }) => id),
  ...Object.keys(WAITING).filter(isMythical),
];
offerWaiting();

describe.each(SKINS)("%s", (skin) => {
  const id = champion(skin),
    each = (look: (dir: View, stage: number, where: string) => void) => {
      for (const dir of VIEWS)
        for (const stage of STAGES)
          look(dir, stage, `${skin} ${dir}, stage ${stage}`);
    };

  // Outside them it goes unseen in a match and in the Lobby before it ships.
  it("is in a group of game pictures", () => {
    expect(Object.values(GROUPS).flat()).toContain(skin);
  });

  // Owner, 14 Dec: nothing of an angel is lost from behind or from the side;
  // 15 Dec: every Goldmend's garment and head piece at every stage.
  it("dresses its body and its head from every side at every stage", () => {
    each((dir, stage, where) => {
      const layers = layersOf(skin, dir, stage);
      for (const part of ["body", "head"] as const)
        expect(layers[part], `${where}: ${part}`).toContain(WORN);
    });
  });

  it("closes a collar round its neck from every side", () => {
    each((dir, stage, where) =>
      expect(all(layersOf(skin, dir, stage)), where).toMatch(
        /id="[^"]*-(?:gorget|collar)"/,
      ),
    );
  });

  it("shows as much from behind as from the front", () => {
    for (const stage of STAGES) {
      const dressed = (dir: View) => {
        const layers = layersOf(skin, dir, stage);
        return partsFor(id).filter((part) => layers[part]?.includes(WORN));
      };
      // Not what stands behind the head from the front (a veil, a crest):
      // from behind it is one with the helm or the hood.
      const front = dressed("down").filter(
        (part) => part !== "earFar" && !ON_THE_FACE[skin]?.includes(part),
      );
      expect(dressed("up"), `stage ${stage}`).toEqual(
        expect.arrayContaining(front.map((part) => fromBehind(id, part))),
      );
    }
  });

  // Owner, 14 Dec: "tất cả những gì thuộc về phần lưng đều phải được nằm
  // trên phần đầu".
  it("wears its back pieces behind the body, and over the head from behind", () => {
    each((dir, stage, where) => {
      const order = orderOf(id, dir),
        layers = layersOf(skin, dir, stage);
      const at = (part: CreaturePart) => order.indexOf(part);
      if (!layers.backpiece?.includes(WORN)) return;
      if (dir !== "up")
        return expect(at("backpiece"), where).toBeLessThan(at("body"));
      for (const part of ["body", "head", "hat"] as const)
        expect(at("backpiece"), `${where}: over ${part}`).toBeGreaterThan(
          at(part),
        );
    });
  });

  // Owner, 14 Dec: "vòng hào quang trên đầu ko được bị bộ phận phần đầu
  // overlay". In profile the near ear's layer lies over the crest's, where the
  // halo is: there it floats clear of the ear, above it or beside it.
  it("has no part of the head over a halo", () => {
    each((dir, stage, where) => {
      const order = orderOf(id, dir),
        layers = layersOf(skin, dir, stage);
      const on = (Object.keys(layers) as CreaturePart[]).filter((part) =>
        layers[part].includes(HALO),
      );
      if (!on.length) return;
      expect(on, where).toHaveLength(1);
      expect(partsFor(id), `${where}: a layer its rig draws`).toContain(on[0]);
      const ring = haloBox(layers[on[0]!]);
      for (const part of ["head", "ears", "earFar", "eyes"] as const)
        if (layers[part] && order.indexOf(part) > order.indexOf(on[0]!))
          for (const shape of shapesOf(unclipped(layers[part])))
            expect(
              shape.length && meets(boxOf([shape]), ring) && shape,
              `${where}: ${part} clear of it`,
            ).toBeFalsy();
    });
  });

  // The stages differ in outline: what the front draws, not its colors.
  // The marks of that print could come out as letters of a real script.
  it("wears no mark of the old rune print, from any side at any stage", () => {
    for (const dir of VIEWS)
      for (const stage of STAGES)
        expect(all(layersOf(skin, dir, stage)), `${dir} ${stage}`).not.toMatch(
          RUNE_PRINT,
        );
  });
  it("draws something new at each stage", () => {
    const outlines = STAGES.map((stage) =>
      [...all(layersOf(skin, "down", stage)).matchAll(/ d="([^"]+)"/g)]
        .map(([, d]) => d)
        .sort()
        .join(),
    );
    expect(new Set(outlines).size).toBe(STAGES.length);
  });
});

it("halos are marked, or the test of them would be empty", () => {
  const halos = REDRAWN.filter(({ id }) => SKIN_ART[id]!.goldmend).filter(
    ({ id }) => all(layersOf(id, "down", 3)).includes(HALO),
  );
  expect(halos.length).toBeGreaterThan(0);
});

/**
 * Where what a layer shows in front is from behind. The rig draws no shoulder
 * layer there: it is one with the collar (chest.ts). Halcyra's wings are its
 * arms, on the wings' layer from behind.
 */
const fromBehind = (id: CharacterId, part: CreaturePart): CreaturePart =>
  part === "shoulder"
    ? "scarf"
    : id === "halcyra" && part.startsWith("arm")
      ? "wings"
      : part;
/** Worn over the face, which nobody sees from behind: a scope over one eye. */
const ON_THE_FACE: Record<string, readonly CreaturePart[]> = {
  "halcyra-starfletch": ["flame"],
};
