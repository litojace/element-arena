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
import { partLayout } from "../../apps/client/src/animation/assets";
import {
  goldmendParts,
  backKind,
} from "../../apps/client/src/skins/goldmend-backs";
import { svgReach } from "./svg-reach";
import { creatureParts } from "../../apps/client/src/creature-design";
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
  it.each(IDS)("keeps %s's wings inside the rig's crops", (id) => {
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

  // CLAUDE.md, "Layer each piece by where it really is in each view" (owner,
  // 12 Dec: the back view drew the wings behind the head and body). From the
  // front the wings are behind the body; from behind, in front of the body
  // and the head (their roots over the shoulders); in profile the near wing
  // in front of the body, the far one behind it.
  it.each(IDS)("layers %s's wings where they really are in each view", (id) => {
    const order = (dir: (typeof VIEWS)[number]) =>
      dir === "down" ? creatureParts : profilePartOrder(dir, id);
    // A bare back wears wings from Stage II; a shell or own wings only gain
    // their extra pair at Stage III (goldmend-backs.ts).
    const winged = backKind(id) === "angel" ? [2, 3] : [3];
    for (const dir of VIEWS)
      for (const stage of [2, 3]) {
        const pieces = goldmendStageSvg(id, stage, dir, HEAD[id][dir]).filter(
          ([, svg]) => svg.includes("data-wing="),
        );
        if (!winged.includes(stage)) {
          expect(pieces, `${id} ${dir} ${stage}: no extra wings`).toEqual([]);
          continue;
        }
        expect(pieces.length, `${id} ${dir} ${stage}`).toBeGreaterThan(0);
        const o = order(dir);
        for (const [part, svg] of pieces) {
          const which = /data-wing="(\w+)"/.exec(svg)![1];
          const at = o.indexOf(part),
            body = o.indexOf("body"),
            head = o.indexOf("head");
          const where = `${id} ${dir} ${stage} ${which} wing on ${part}`;
          if (dir === "down") expect(at, where).toBeLessThan(body);
          else if (dir === "up") {
            expect(at, where).toBeGreaterThan(body);
            expect(at, where).toBeGreaterThan(head);
          } else if (which === "near") {
            // Over the back (on the body, after its own art), but under the
            // near arm, its hand and what it holds (owner, 14 Dec: "đặt tay
            // phía trên lớp layer của cánh mới đúng chứ").
            expect(at, where).toBeGreaterThanOrEqual(body);
            expect(at, `${where}: under the near arm`).toBeLessThan(
              o.indexOf("armR"),
            );
          } else expect(at, where).toBeLessThan(body);
        }
      }
  });

  // A champion's own back, wings or arms are replaced by a new piece, never
  // its old outline repainted (owner, 14 Dec: "Chữ m ko thay đổi hẳn bộ phận
  // của tướng à?"), or taken off for angel wings: from Stage II the part
  // holds only the Goldmend piece, in Goldmend paints, none of its own art.
  it("replaces a champion's own parts with new Goldmend pieces", () => {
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
          goldmendParts(id, dir === "up"),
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
            if (swap === "remove") {
              expect(own, where).toBe("");
              continue;
            }
            if (!own) continue; // A part this view doesn't draw.
            for (const piece of swap)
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
      "astrabun",
      "wombolder",
      "shadopus",
    ];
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
    // arcs are on the layer drawn after every head layer, in every view and
    // stage, and none of it under the ears.
    it.each(HALOS)(
      "draws all of %s's halo over every part of the head",
      (id) => {
        const HEAD_LAYERS = [
          "head",
          "ears",
          "earFar",
          "eyes",
          "flame",
        ] as const;
        for (const dir of VIEWS)
          for (const stage of [1, 2, 3]) {
            const { layers } = creatureLayers(id, dir, "normal", {
              skin: `${id}-goldmend`,
              stage,
            });
            const where = `${id} ${dir} ${stage}`;
            for (const part of HEAD_LAYERS)
              expect(layers[part], `${where}: halo on ${part}`).not.toContain(
                "data-halo",
              );
            expect(layers.hat, `${where} far`).toContain('data-halo="far"');
            expect(layers.hat, `${where} near`).toContain('data-halo="near"');
            const o = order(dir, id);
            for (const part of HEAD_LAYERS)
              if (o.includes(part))
                expect(
                  o.indexOf("hat"),
                  `${where}: hat over ${part}`,
                ).toBeGreaterThan(o.indexOf(part));
          }
      },
    );

    // Anatomy on the head-top stays (the audit: Lumoth's forelock, Astrabun's
    // moon mark, Wombolder's pebble).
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
