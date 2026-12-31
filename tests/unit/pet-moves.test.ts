import { afterEach, describe, expect, it } from "vitest";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
  type PetSkin,
} from "../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../apps/client/src/pets/pet-art";
import {
  partsInOrder,
  petMoves,
  trickPose,
} from "../../apps/client/src/pets/pet-rig";
import { designOf, PET_CAST } from "../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../apps/client/src/pet-redesign/registry";
import {
  actsOf,
  playAct,
  type Act,
  type Frame,
} from "../../scripts/pets/redesign/move-frames";

/**
 * How a 2.0 pet moves (owner, 30 Dec 2026: "bộ phận này lẹm vô bộ phận khác"):
 * measured on the drawings themselves, twelve moments of every move in every
 * view. The rules: pet-redesign/moves/motion.ts.
 */
const VIEWS: readonly PetView[] = [
  "front",
  "front3q",
  "side",
  "back3q",
  "back",
];
const MOMENTS = 12;
type Point = [number, number];
type Matrix = readonly number[];
const at = (m: Matrix, [x, y]: Point): Point => [
  m[0]! * x + m[2]! * y + m[4]!,
  m[1]! * x + m[3]! * y + m[5]!,
];
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const numbers = (text: string) =>
  [...text.matchAll(/-?\d*\.?\d+/g)].map((m) => Number(m[0]));

/** How a species' arm is drawn: its root and its paw's middle, before it is
 *  put in place, and the paw's radius. */
const ARM = {
  quillpup: { root: [0, -4.4] as Point, paw: [0, 2] as Point, r: 3.6 },
  sproutling: { root: [0, -6] as Point, paw: [0, 4] as Point, r: 3 },
};
const WHOLE_DROP = /^<g transform="translate\(0 2\.5\)">/;

/** Where an arm's root and paw are drawn, read off its picture. */
function drawnArm(svg: string, species: keyof typeof ARM) {
  const drop = WHOLE_DROP.test(svg) ? 2.5 : 0;
  const [x, y, turn] = numbers(
    /translate\((\S+ \S+)\) rotate\((\S+)\)/.exec(svg)!.slice(1).join(" "),
  ) as [number, number, number];
  const a = (turn * Math.PI) / 180;
  const place = ([px, py]: Point): Point => [
    x + px * Math.cos(a) - py * Math.sin(a),
    y + px * Math.sin(a) + py * Math.cos(a) + drop,
  ];
  return { root: place(ARM[species].root), paw: place(ARM[species].paw) };
}
/** The face the eyes and mouth are in, read off the eyes: an oval. */
function drawnFace(svg: string) {
  const drop = WHOLE_DROP.test(svg) ? 2.5 : 0;
  const eyes = [
    ...svg.matchAll(
      /<ellipse cx="(\S+)" cy="(\S+)" rx="(\S+)" ry="(\S+)" fill="#1d2333"/g,
    ),
  ].map((m) => m.slice(1, 5).map(Number));
  if (!eyes.length) return null;
  const left = Math.min(...eyes.map(([x, , rx]) => x! - rx!)),
    right = Math.max(...eyes.map(([x, , rx]) => x! + rx!));
  const [, y, , ry] = eyes[0]!;
  // From the eyes' top to under the mouth.
  const top = y! - ry! + drop,
    foot = y! + 11 + drop;
  return {
    middle: [(left + right) / 2, (top + foot) / 2] as Point,
    rx: (right - left) / 2,
    ry: (foot - top) / 2,
  };
}

/** Every fault in a move: which limb, when, and by how much. */
function faults(skin: PetSkin, view: PetView, act: Act): string[] {
  const found: string[] = [];
  const orders = new Map<PetView, string>();
  playAct(skin, view, act, MOMENTS, ({ anim, q }: Frame) => {
    const { layers } = petLayers(skin, "t", anim.view);
    const say = (what: string) =>
      found.push(`${act.name} ${anim.view} at ${q.toFixed(2)}: ${what}`);
    const mats = anim.matrices();
    const order = partsInOrder(
      layers.map(([layer, svg]) => ({ layer, svg })),
      anim,
    )
      .map(({ layer }) => layer)
      .join(" ");
    if ((orders.get(anim.view) ?? order) !== order) say("changed its order");
    orders.set(anim.view, order);
    const art = Object.fromEntries(layers);
    const species = skin.species;
    const face = art.eyes ? drawnFace(art.eyes) : null;
    if (species === "shellkin") {
      // Its head is over the shell: it never slides far across it.
      const off = face && apart(at(mats.head!, face.middle), face.middle);
      if (off && off > 7) say(`head ${off.toFixed(1)} from its neck`);
      return;
    }
    for (const limb of ["armL", "armR"] as const) {
      if (!art[limb]) continue;
      const { root, paw } = drawnArm(art[limb]!, species);
      const m = mats[limb]!;
      const gap = apart(at(m, root), at(mats.body!, root));
      if (gap > 1.5) say(`${limb} ${gap.toFixed(1)} off its shoulder`);
      if (!face) continue;
      // (Against the eyes open: a shut eye is a smaller target.)
      const holder = species === "quillpup" ? mats.head! : mats.body!;
      const [x, y] = at(m, paw),
        [fx, fy] = at(holder, face.middle),
        r = ARM[species].r;
      const into = Math.hypot(
        (x - fx) / (face.rx + r),
        (y - fy) / (face.ry + r),
      );
      if (into < 1) say(`${limb}'s paw over the face (${into.toFixed(2)})`);
    }
  });
  return found;
}

/** A look of each Legendary flaunt and Mythical signature, and its trick. */
const signatures = Object.values(PET_SKIN_BY_ID)
  .filter((s): s is PetSkin => s?.rarity === "legendary" || !!s?.mythic)
  .map((skin) => ({ skin, trick: petMoves(skin).tap[0]! }));

describe("the pets' 2.0 moves", () => {
  afterEach(() => {
    for (const species of PET_SPECIES_IDS)
      usePetDesign(species, designOf(species, PET_CAST[species]) ?? null);
  });

  it.each(PET_SPECIES_IDS)(
    "%s: every limb stays on its joint, clear of the face, in one order",
    (species) => {
      usePetDesign(species, designOf(species, "new")!);
      const skin = PET_SKIN_BY_ID[`pet-${species}-classic`]!;
      const found = VIEWS.flatMap((view) =>
        actsOf(skin).flatMap((act) => faults(skin, view, act)),
      );
      expect(found).toEqual([]);
    },
  );

  it("so do the Legendary flaunts and the Mythical signatures", () => {
    for (const species of PET_SPECIES_IDS)
      usePetDesign(species, designOf(species, "new")!);
    const found = signatures.flatMap(({ skin, trick }) =>
      VIEWS.flatMap((view) =>
        faults(skin, view, { name: `${skin.id} ${trick}`, trick }),
      ),
    );
    expect(found).toEqual([]);
  });

  it("the measure sees what the old moves did to the new Quillpup", () => {
    usePetDesign("quillpup", {
      ...designOf("quillpup", "new")!,
      motion: undefined,
      pivots: undefined,
    });
    const skin = PET_SKIN_BY_ID["pet-quillpup-classic"]!;
    const found = actsOf(skin).flatMap((act) => faults(skin, "front", act));
    expect(found.some((f) => f.includes("over the face"))).toBe(true);
    expect(found.some((f) => f.includes("off its shoulder"))).toBe(true);
    expect(found.some((f) => f.includes("changed its order"))).toBe(true);
  });

  it("a ball and a shell really hide the face, then show it again", () => {
    for (const [species, trick] of [
      ["quillpup", "curl"],
      ["shellkin", "tuck"],
    ] as const) {
      usePetDesign(species, designOf(species, "new")!);
      const views: PetView[] = [];
      playAct(
        PET_SKIN_BY_ID[`pet-${species}-classic`]!,
        "front",
        { name: trick, trick },
        MOMENTS,
        ({ anim }) => views.push(anim.view),
      );
      expect(views.filter((v) => v === "back").length).toBeGreaterThan(5);
      expect(views.at(-1)).toBe("front");
    }
  });

  it("version 1's bodies keep version 1's moves", () => {
    const old = trickPose("hop", 0.3, 1);
    for (const species of PET_SPECIES_IDS) {
      usePetDesign(species, null);
      expect(trickPose("hop", 0.3, 1, species)).toEqual(old);
    }
  });
});
