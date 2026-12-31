import { afterEach, describe, expect, it } from "vitest";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
  type PetSkin,
} from "../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../apps/client/src/pets/pet-art";
import {
  partsInOrder,
  PetAnimator,
  petMoves,
  trickPose,
  type PetTrick,
} from "../../apps/client/src/pets/pet-rig";
import { designOf, PET_CAST } from "../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../apps/client/src/pet-redesign/registry";
import { isKept } from "../../apps/client/src/pet-redesign/moves/kept";
import {
  actsOf,
  playAct,
  secondsOf,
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
/** The most a body may grow or shrink from one frame to the next (25 a second). */
const MOST_IN_A_FRAME = 0.08;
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
  playAct(skin, view, act, MOMENTS, ({ anim, q }: Frame) => {
    const { layers } = petLayers(skin, "t", anim.view, { moves: true });
    const say = (what: string) =>
      found.push(`${act.name} ${anim.view} at ${q.toFixed(2)}: ${what}`);
    const mats = anim.matrices();
    // What a moment shows comes and goes; which is over which doesn't.
    const drawn = layers.map(([layer]) => layer);
    const shown = partsInOrder(
      layers.map(([layer, svg]) => ({ layer, svg })),
      anim,
    ).map(({ layer }) => layer);
    if (shown.join() !== drawn.filter((l) => shown.includes(l)).join())
      say("changed its order");
    const art = Object.fromEntries(layers);
    const species = skin.species;
    const face = art.eyes ? drawnFace(art.eyes) : null;
    if (species === "shellkin") {
      // Its head is over the shell: it never slides far across it, but
      // when it draws in (its own test, below).
      if (shown.includes("hollow")) return;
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
      // (A ball's quills are over its face and its paws alike.)
      if (!face || shown.includes("coatTop")) continue;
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

  it("a ball and a shell hide the face in the view they are in, then show it", () => {
    for (const [species, trick, over] of [
      ["quillpup", "curl", "coatTop"],
      ["shellkin", "tuck", "shade"],
    ] as const) {
      usePetDesign(species, designOf(species, "new")!);
      const skin = PET_SKIN_BY_ID[`pet-${species}-classic`]!;
      for (const view of ["front", "front3q", "side"] as const) {
        const hidden: boolean[] = [];
        playAct(skin, view, { name: trick, trick }, 40, ({ anim }) =>
          hidden.push(
            anim.pose[over].shown > 0.9 &&
              Math.min(anim.pose[over].sx, anim.pose[over].sy) > 0.9,
          ),
        );
        const name = `${species} ${view}`;
        expect(hidden.filter(Boolean).length, name).toBeGreaterThan(12);
        expect([hidden[0], hidden.at(-1)], name).toEqual([false, false]);
      }
    }
  });

  it("no move turns a pet round, nor changes its size from one frame to the next", () => {
    for (const species of PET_SPECIES_IDS)
      usePetDesign(species, designOf(species, "new")!);
    const skins = [
      ...PET_SPECIES_IDS.map((s) => PET_SKIN_BY_ID[`pet-${s}-classic`]!),
      ...signatures.map(({ skin }) => skin),
    ];
    const found: string[] = [];
    for (const skin of skins)
      for (const view of VIEWS)
        for (const act of actsOf(skin)) {
          let last: [number, number] | null = null;
          // Every frame of it, at 25 a second.
          const n = Math.round(secondsOf(act, skin.species) * 25);
          playAct(skin, view, act, n, ({ anim, q, t }) => {
            const say = (what: string) =>
              found.push(
                `${skin.id} ${act.name} ${view} ${q.toFixed(2)}: ${what}`,
              );
            if (anim.view !== view) say(`turned to ${anim.view}`);
            const whole =
              "trick" in act
                ? trickPose(act.trick, q, t, skin.species)
                : { sx: 1, sy: 1 };
            const m = anim.matrices().body!;
            const size: [number, number] = [
              Math.hypot(m[0]!, m[1]!) * whole.sx,
              Math.hypot(m[2]!, m[3]!) * whole.sy,
            ];
            const by = last
              ? Math.max(...size.map((s, i) => Math.abs(s / last![i]! - 1)))
              : 0;
            if (by > MOST_IN_A_FRAME) say(`size by ${(by * 100).toFixed(0)}%`);
            last = size;
          });
        }
    expect(found).toEqual([]);
  });

  it("a part a move keeps grows or fades in and out, never on or off in one frame", () => {
    const found: string[] = [];
    for (const species of ["quillpup", "shellkin"] as const) {
      usePetDesign(species, designOf(species, "new")!);
      const skin = PET_SKIN_BY_ID[`pet-${species}-classic`]!;
      const trick = species === "quillpup" ? "curl" : "tuck";
      const act = { name: trick, trick } as const;
      const n = Math.round(secondsOf(act, species) * 25);
      for (const view of ["front", "front3q", "side"] as const) {
        const last: Partial<Record<string, { shown: number; size: number }>> =
          {};
        playAct(skin, view, act, n, ({ anim, q }) => {
          for (const [bone, { shown, sx, sy }] of Object.entries(anim.pose)) {
            // (Lids change places with the open eyes, as a blink does.)
            if (bone.startsWith("eyes")) continue;
            const size = Math.min(1, sx * sy);
            const was = last[bone] ?? { shown, size };
            // One that grows is solid from the start, but tiny.
            const by =
              Math.abs(shown - was.shown) *
              Math.min(was.shown ? was.size : 1, shown ? size : 1);
            if (by > 0.6)
              found.push(
                `${species} ${view} ${bone} at ${q.toFixed(2)}: ${by}`,
              );
            last[bone] = { shown, size };
          }
        });
      }
    }
    expect(found).toEqual([]);
  });

  it("a tucked head is inside the opening before it is half dark", () => {
    usePetDesign("shellkin", designOf("shellkin", "new")!);
    const skin = PET_SKIN_BY_ID["pet-shellkin-classic"]!;
    for (const view of ["front", "front3q"] as const) {
      const layers = new Map(
        petLayers(skin, "t", view, { moves: true }).layers,
      );
      // How big the dark and the hole are beside the head's outline.
      const sizes = (layer: "hollow" | "shade") =>
        [...layers.get(layer)!.matchAll(/scale\(([\d.]+) ([\d.]+)\)/g)].map(
          ([, x, y]) => [Number(x), Number(y)] as const,
        );
      const hole = sizes("hollow").at(-1)!,
        dark = sizes("shade")[0]!;
      let seen = 0;
      playAct(skin, view, { name: "tuck", trick: "tuck" }, 72, ({ anim }) => {
        if (anim.pose.shade.shown <= 0.5) return;
        seen++;
        const m = anim.matrices().shade!,
          shell = anim.matrices().hollow!;
        expect(dark[0] * m[0]!, view).toBeLessThan(hole[0] * shell[0]! + 0.02);
        expect(dark[1] * m[3]!, view).toBeLessThan(hole[1] * shell[3]! + 0.02);
      });
      expect(seen, view).toBeGreaterThan(20);
    }
  });

  it("a tap in the middle of a tuck starts the new move at once, without a jump", () => {
    usePetDesign("shellkin", designOf("shellkin", "new")!);
    const anim = new PetAnimator(PET_SKIN_BY_ID["pet-shellkin-classic"]!, 7);
    anim.reset(false, "front");
    const frame = (trick: PetTrick, trickP: number, i: number) => {
      const t = 3 + i / 60;
      anim.step({
        ...{ dt: 1 / 60, t, speed: 0, flip: false, airborne: false },
        ...{ look: 0, view: "front", trick, trickP },
      });
      return anim.pose.head.sx;
    };
    // To the rest in its shell (1 s of 2.9), then a hop.
    let size = 1;
    for (let i = 0; i < 60; i++) size = frame("tuck", i / 174, i);
    expect(size).toBeLessThan(0.7);
    for (let i = 0; i < 14; i++) {
      const next = frame("hop", i / 60, 60 + i);
      expect(Math.abs(next - size), `frame ${i}`).toBeLessThan(0.08);
      size = next;
    }
    expect(size).toBeGreaterThan(0.95);
    expect(anim.pose.hollow.shown).toBe(0);
  });

  it("the parts a move keeps are never in a still picture, nor shown at rest", () => {
    for (const species of PET_SPECIES_IDS) {
      usePetDesign(species, designOf(species, "new")!);
      const skin = PET_SKIN_BY_ID[`pet-${species}-classic`]!;
      for (const view of ["front", "front3q", "side"] as const) {
        const still = petLayers(skin, "t", view).layers.map(([l]) => l);
        const moving = petLayers(skin, "t", view, { moves: true }).layers;
        expect(still.filter(isKept), `${species} ${view}`).toEqual([]);
        // Both kinds of closed eyes, at least.
        expect(moving.map(([l]) => l)).toEqual(
          expect.arrayContaining(["eyesJoy", "eyesShut"]),
        );
        playAct(skin, view, { name: "stand", going: 0 }, 1, ({ anim }) =>
          expect(
            partsInOrder(
              moving.map(([layer, svg]) => ({ layer, svg })),
              anim,
            ).map(({ layer }) => layer),
          ).toEqual(still),
        );
      }
    }
  });

  it("eyes close happy in a giggle and soft in a shake", () => {
    for (const species of PET_SPECIES_IDS) {
      usePetDesign(species, designOf(species, "new")!);
      const skin = PET_SKIN_BY_ID[`pet-${species}-classic`]!;
      for (const [trick, lids] of [
        ["giggle", "eyesJoy"],
        ["shake", "eyesShut"],
      ] as const) {
        const seen = new Set<string>();
        playAct(skin, "front", { name: trick, trick }, MOMENTS, ({ anim }) => {
          for (const eyes of ["eyes", "eyesJoy", "eyesShut"] as const)
            if (anim.pose[eyes].shown) seen.add(eyes);
        });
        expect([...seen].sort(), `${species} ${trick}`).toEqual(["eyes", lids]);
      }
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
