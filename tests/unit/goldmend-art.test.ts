import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { DOMParser } from "@xmldom/xmldom";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { creaturePalette } from "../../apps/client/src/creature-palette";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import { goldmendStageSvg } from "../../apps/client/src/skins/modern-goldmend";
import { HEAD } from "../../apps/client/src/skins/skin-art";
import { partLayout } from "../../apps/client/src/animation/assets";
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

/**
 * The points a piece's drawing reaches: each path command's points (an arc's
 * end with its radii round it, so its bulge counts) and each circle's box.
 * The pieces draw in absolute coordinates.
 */
function reach(svg: string): [number, number][] {
  const out: [number, number][] = [];
  for (const [, d] of svg.matchAll(/ d="([^"]+)"/g)) {
    const toks = d.match(/[MLCQAZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
    let cmd = "",
      args: number[] = [];
    const take = () => {
      const size = { M: 2, L: 2, C: 6, Q: 4, A: 7 }[cmd.toUpperCase()] ?? 0;
      while (size && args.length >= size) {
        const a = args.splice(0, size);
        if (cmd.toUpperCase() === "A") {
          const [rx, ry, , , , x, y] = a;
          out.push([x - rx, y - ry], [x + rx, y + ry]);
        } else for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]]);
      }
    };
    for (const t of toks) {
      if (/[a-z]/i.test(t)) {
        take();
        cmd = t;
      } else args.push(+t);
    }
    take();
  }
  for (const [, cx, cy, r] of svg.matchAll(
    /cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)"/g,
  ))
    out.push([+cx - +r, +cy - +r], [+cx + +r, +cy + +r]);
  return out;
}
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

  it.each(IDS)("keeps %s's own dark, accent and glow (its anatomy)", (id) => {
    const own = creaturePalette[id],
      p = SKIN_ART[`${id}-goldmend`].palette;
    expect([p.dark, p.accent, p.glow]).toEqual([
      own.dark,
      own.accent,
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
          if (part !== "wings" && part !== "scarf") continue;
          const pts = reach(svg);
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
    for (const dir of VIEWS)
      for (const stage of [2, 3]) {
        const pieces = goldmendStageSvg(id, stage, dir, HEAD[id][dir]).filter(
          ([, svg]) => svg.includes("data-wing="),
        );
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
          } else if (which === "near") expect(at, where).toBeGreaterThan(body);
          else expect(at, where).toBeLessThan(body);
        }
      }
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
