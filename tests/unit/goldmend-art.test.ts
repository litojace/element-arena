import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { DOMParser } from "@xmldom/xmldom";
import {
  creatureLayers,
  creatureSvg,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { creaturePalette } from "../../apps/client/src/creature-palette";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import { goldmendStageSvg } from "../../apps/client/src/skins/modern-goldmend";
import { HEAD } from "../../apps/client/src/skins/skin-art";
import { partLayout, partsFor } from "../../apps/client/src/animation/assets";
import {
  GOLDMEND_CONCEPTS,
  conceptFor,
} from "../../apps/client/src/skins/goldmend-concepts";
import { svgReach } from "./svg-reach";
import {
  ANIMATED_CRESTS,
  creatureParts,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";

/**
 * The Goldmend Mythicals' art (first pass): every view at every Awakening
 * stage is well-formed SVG, because the rig decodes each part as an image
 * and an image that is not well-formed never shows (a bare `data-halo`
 * attribute blanked Voltkit's head-top texture in the first clips); and the
 * champion keeps its own anatomy colours under the glaze.
 */
const IDS = Object.keys(GOLDMEND_LOOK) as CharacterId[];

const VIEWS = ["down", "left", "right", "up"] as const;

describe("Goldmend art", () => {
  it.each(IDS)("draws %s as well-formed SVG in every view and stage", (id) => {
    for (const view of VIEWS)
      for (const stage of [1, 2, 3]) {
        const errors: string[] = [];
        new DOMParser({
          onError: (_l: string, m: string) => errors.push(m),
        } as any).parseFromString(
          creatureSvg(id, view, undefined, undefined, "normal", {
            skin: `${id}-goldmend`,
            stage,
          }),
          "image/svg+xml",
        );
        expect(errors, `${id} ${view} stage ${stage}`).toEqual([]);
      }
  });

  it("would catch an attribute without a value", () => {
    const errors: string[] = [];
    new DOMParser({
      onError: (_l: string, m: string) => errors.push(m),
    } as any).parseFromString(
      `<svg xmlns="http://www.w3.org/2000/svg"><g data-halo></g></svg>`,
      "image/svg+xml",
    );
    expect(errors.length).toBeGreaterThan(0);
  });

  // An accent that is only trim turns gold (pass 2: Coilemur's tail bands
  // and coil bracers); every other champion's accent is anatomy and stays.
  it.each(IDS)("keeps %s's own dark, accent and glow (its anatomy)", (id) => {
    const own = creaturePalette[id],
      p = SKIN_ART[`${id}-goldmend`].palette;
    expect([p.dark, p.accent, p.glow]).toEqual([
      own.dark,
      GOLDMEND_LOOK[id]!.giltAccent ? "#f0d68a" : own.accent,
      own.glow,
    ]);
  });

  // The rig draws each part from its crop box: a piece past it is cut off
  // in play (the first wings ran to x -37..239; the box is 12..188).
  it.each(IDS)("keeps %s's stage pieces inside the rig's crops", (id) => {
    for (const dir of VIEWS)
      for (const stage of [1, 2, 3])
        for (const [part, svg] of goldmendStageSvg(
          id,
          stage,
          dir,
          HEAD[id][dir],
        )) {
          if (part !== "wings" && part !== "scarf" && part !== "body") continue;
          const pts = svgReach(svg);
          const [x, y, w, h] = partLayout(id, part, dir, {
            skin: `${id}-goldmend`,
            stage,
          }).box;
          const xs = pts.map((p) => p[0]),
            ys = pts.map((p) => p[1]);
          expect(
            Math.min(...xs),
            `${id} ${dir} ${stage} ${part} left`,
          ).toBeGreaterThanOrEqual(x);
          expect(
            Math.max(...xs),
            `${id} ${dir} ${stage} ${part} right`,
          ).toBeLessThanOrEqual(x + w);
          expect(
            Math.min(...ys),
            `${id} ${dir} ${stage} ${part} top`,
          ).toBeGreaterThanOrEqual(y);
          expect(
            Math.max(...ys),
            `${id} ${dir} ${stage} ${part} bottom`,
          ).toBeLessThanOrEqual(y + h);
        }
  });

  // Owner, 14 Dec: no angel wings glued on every champion, and a champion's
  // own wings, shell or back are never taken off: they are restyled
  // (goldmend-concepts.ts). So no part a champion draws as itself is empty
  // in its Goldmend, at any stage, and nothing draws the old angel wings.
  it.each(IDS)("keeps %s's own wings and back, and adds no wings", (id) => {
    for (const dir of VIEWS) {
      const own = creatureLayers(id, dir).layers;
      for (const stage of [1, 2, 3]) {
        const { layers } = creatureLayers(id, dir, "normal", {
          skin: `${id}-goldmend`,
          stage,
        });
        const all = Object.values(layers).join("");
        expect(all, `${id} ${dir} ${stage}`).not.toContain("data-wing=");
        for (const part of ["wings", "tail", "backpiece"] as CreaturePart[])
          if (own[part])
            expect(layers[part], `${id} ${dir} ${stage} ${part}`).not.toBe("");
      }
    }
  });

  // What a Goldmend draws of its angel, from one side: the restyle steps
  // (`data-gm`) and the pieces in place of a limb, a piece seen from behind
  // under the name of the piece it is from the front (Halcyra's arms aren't
  // drawn from behind: its folded wings take its wing-arms' place).
  const SAME_FROM_BEHIND: Record<string, string> = {
    "folded-wing-arms": "wing-arm",
  };
  const shows = (
    id: CharacterId,
    dir: (typeof VIEWS)[number],
    stage: number,
  ) => {
    const { layers } = creatureLayers(id, dir, "normal", {
      skin: `${id}-goldmend`,
      stage,
    });
    const all = Object.values(layers).join("");
    return new Set(
      [
        ...all.matchAll(/data-gm="([\w-]+)"/g),
        ...all.matchAll(/data-goldmend-piece="([\w-]+)"/g),
      ].map(([, k]) => SAME_FROM_BEHIND[k] ?? k),
    );
  };

  // Owner, 14 Dec: "chú ý kỹ view phía sau lưng để ko bị mất chi tiết hoặc
  // bộ phận nha, so sánh view trước và sau". Every step of a champion's angel
  // drawn from the front is drawn from behind and from the side too (the
  // first draft lost Halcyra's wings from behind, and drew Pangrove's olive
  // sprig off its tail there).
  it.each(Object.keys(GOLDMEND_CONCEPTS) as CharacterId[])(
    "draws %s's angel from behind and the side as from the front",
    (id) => {
      for (const stage of [2, 3]) {
        const front = [...shows(id, "down", stage)].sort();
        expect(front.length, `${id} ${stage}: its angel shows`).toBeGreaterThan(
          0,
        );
        for (const dir of ["up", "left", "right"] as const)
          expect(
            [...shows(id, dir, stage)].sort(),
            `${id} ${dir} ${stage}`,
          ).toEqual(front);
      }
    },
  );

  // A wing-limb is replaced by its Goldmend piece from Stage II (Halcyra's
  // wing-arms, Glacelle's flaps): the part holds only the piece, in
  // Goldmend paints, none of its own art.
  it("puts Goldmend pieces in place of wing-limbs", () => {
    const PAINTS = new Set([
      "#fbfaf6",
      "#f1e6c8",
      "#f0d68a",
      "#c9a24e",
      "#a8823a",
      "#29324a",
      "#eef0f5",
    ]);
    for (const id of IDS)
      for (const dir of VIEWS)
        for (const [part, swap] of Object.entries(
          conceptFor(id, dir === "up").swap,
        ))
          for (const stage of [1, 2, 3]) {
            const { layers } = creatureLayers(id, dir, "normal", {
              skin: `${id}-goldmend`,
              stage,
            });
            const own = layers[part as CreaturePart].split(
              '<g class="skin-awakening">',
            )[0];
            const where = `${id} ${dir} ${stage} ${part}`;
            if (stage === 1) {
              // Stage I is the champion as it is.
              expect(own, where).not.toContain("data-goldmend-piece");
              continue;
            }
            if (!own) continue; // A part this view doesn't draw.
            for (const piece of swap ?? [])
              expect(own, where).toContain(`data-goldmend-piece="${piece}"`);
            expect(own, `${where}: none of its own gradients`).not.toMatch(
              /fill="url\(#/,
            );
            for (const [, f] of own.matchAll(/fill="(#[0-9a-fA-F]{6})"/g))
              expect(PAINTS.has(f.toLowerCase()), `${where}: ${f}`).toBe(true);
          }
  });

  // A held piece is re-made for the set (pass 2): the champion's own comes
  // off and the Goldmend one is drawn in its place, at every stage.
  it.each(["tidefin", "pyranda", "duskveil", "astrabun"] as CharacterId[])(
    "re-makes %s's held piece",
    (id) => {
      for (const stage of [1, 2, 3]) {
        const { layers } = creatureLayers(id, "down", "normal", {
          skin: `${id}-goldmend`,
          stage,
        });
        const all = Object.values(layers).join("");
        expect(all, `${id} ${stage}: its own held piece`).not.toContain(
          'data-held="1"',
        );
        expect(all, `${id} ${stage}: the Goldmend one`).toContain(
          `data-goldmend-held="${id}"`,
        );
      }
    },
  );

  // Pass 3: each champion's own head piece in place of the shared circlet
  // (goldmend-heads.ts), re-made where it sat, or kept under a halo.
  describe("head pieces", () => {
    const HALOS: CharacterId[] = [
      "lumoth",
      "pyranda",
      "wombolder",
      "shadopus",
      // Its blossom crown lifts into a halo from Stage II.
      "mossloth",
      // Its frost crown lifts into a halo from Stage II.
      "glacelle",
      // A halo of stars over its crescent from Stage II.
      "mystowl",
    ];
    /** The first stage a champion's halo shows (Stage I by default). */
    const HALO_FROM: Partial<Record<CharacterId, number>> = {
      mossloth: 2,
      glacelle: 2,
      mystowl: 2,
    };
    const order = (dir: (typeof VIEWS)[number], id: CharacterId) =>
      dir === "down" ? creatureParts : profilePartOrder(dir, id);

    it.each(IDS)(
      "gives %s its own head piece from the front and the side",
      (id) => {
        for (const dir of ["down", "left", "right"] as const) {
          const { layers } = creatureLayers(id, dir, "normal", {
            skin: `${id}-goldmend`,
            stage: 1,
          });
          expect(Object.values(layers).join(""), `${id} ${dir}`).toContain(
            `data-goldmend-head="${id}"`,
          );
        }
      },
    );

    // No part of the head covers any part of a halo (owner, 14 Dec: "vòng
    // hào quang trên đầu ko được bị bộ phận phần đầu overlay"): both its
    // arcs are on one layer drawn after every other head layer, in every
    // view and stage, and none of it under the ears. That layer is one the
    // battle rig draws (partsFor): the hat layer only exists in the rig for
    // an animated crest, and a halo there vanished in battle.
    it.each(HALOS)(
      "draws all of %s's halo over every part of the head",
      (id) => {
        const HEAD_LAYERS = [
          "head",
          "ears",
          "earFar",
          "eyes",
          "flame",
          "hat",
        ] as const;
        const on = ANIMATED_CRESTS.has(id) ? "hat" : "flame";
        expect(partsFor(id), `${id}: the rig draws ${on}`).toContain(on);
        for (const dir of VIEWS)
          for (const stage of [1, 2, 3].filter(
            (s) => s >= (HALO_FROM[id] ?? 1),
          )) {
            const { layers } = creatureLayers(id, dir, "normal", {
              skin: `${id}-goldmend`,
              stage,
            });
            const where = `${id} ${dir} ${stage}`;
            for (const part of HEAD_LAYERS)
              if (part !== on)
                expect(layers[part], `${where}: halo on ${part}`).not.toContain(
                  "data-halo",
                );
            expect(layers[on], `${where} far`).toContain('data-halo="far"');
            expect(layers[on], `${where} near`).toContain('data-halo="near"');
            const o = order(dir, id);
            for (const part of HEAD_LAYERS)
              if (part !== on && o.includes(part) && layers[part])
                expect(
                  o.indexOf(on),
                  `${where}: ${on} over ${part}`,
                ).toBeGreaterThan(o.indexOf(part));
          }
      },
    );

    // Anatomy on the head-top stays (the audit: Lumoth's forelock, Astrabun's
    // moon mark, Wombolder's pebble).
    // Astrabun's halo went for its own moon lit (owner, 15 Dec: "bỏ vòng
    // hào quang nhỏ trên đầu astrabun đi, cho cái hình mặt trăng trên tráng
    // nói phát sáng"): no halo in any view or stage, the moon glowing
    // wherever it shows (not from behind).
    it("lights Astrabun's moon in place of a halo", () => {
      for (const dir of VIEWS)
        for (const stage of [1, 2, 3]) {
          const { layers } = creatureLayers("astrabun", dir, "normal", {
            skin: "astrabun-goldmend",
            stage,
          });
          const all = Object.values(layers).join("");
          const at = `astrabun ${dir} ${stage}`;
          expect(all, at).not.toContain("data-halo");
          if (dir !== "up")
            expect(layers.flame, at).toContain('data-gm-piece="moon-glow"');
        }
    });

    it.each(["lumoth", "astrabun", "wombolder"] as CharacterId[])(
      "keeps %s's own head-top piece",
      (id) => {
        for (const dir of VIEWS) {
          const plain = creatureLayers(id, dir, "normal").layers.flame;
          const worn = creatureLayers(id, dir, "normal", {
            skin: `${id}-goldmend`,
            stage: 1,
          }).layers.flame;
          // Its own shapes, as drawn (the skin's palette aside).
          const shapes = (svg: string) =>
            [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
          for (const d of shapes(plain))
            expect(shapes(worn), `${id} ${dir}`).toContain(d);
        }
      },
    );

    // The rig crops each part: a head piece past its box is cut off in play.
    it.each(IDS)("keeps %s's head piece inside the rig's crops", (id) => {
      for (const dir of VIEWS) {
        const look = { skin: `${id}-goldmend`, stage: 3 };
        const { layers } = creatureLayers(id, dir, "normal", look);
        for (const part of ["flame", "hat", "ears"] as const) {
          const piece = /<g data-goldmend-head="[a-z]+">[\s\S]*$/.exec(
            layers[part],
          )?.[0];
          if (!piece || !piece.includes("data-halo")) continue;
          // Profile head layers are drawn 8% wider about x 100 (layerX).
          const wide = dir === "left" || dir === "right" ? 1.08 : 1;
          const pts = svgReach(
            /<g data-halo="(near|far)">[\s\S]*?<\/g><\/g>/.exec(piece)?.[0] ??
              "",
          ).map(([x, y]) => [100 + (x - 100) * wide, y]);
          const [x, y, w, h] = partLayout(id, part, dir, look).box;
          for (const [px, py] of pts) {
            expect(px, `${id} ${dir} ${part} x`).toBeGreaterThanOrEqual(x);
            expect(px, `${id} ${dir} ${part} x`).toBeLessThanOrEqual(x + w);
            expect(py, `${id} ${dir} ${part} y`).toBeGreaterThanOrEqual(y);
            expect(py, `${id} ${dir} ${part} y`).toBeLessThanOrEqual(y + h);
          }
        }
      }
    });
  });

  it("has no wings at Stage I", () => {
    for (const id of IDS)
      for (const dir of VIEWS)
        expect(
          goldmendStageSvg(id, 1, dir, HEAD[id][dir]).filter(([, svg]) =>
            svg.includes("data-wing="),
          ),
        ).toEqual([]);
  });
});
