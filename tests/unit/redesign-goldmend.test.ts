import { afterEach, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { mark, restyleGroups } from "../../apps/client/src/art/marks";
import {
  ANIMATED_CRESTS,
  creatureLayers,
  creatureParts,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import { haloCentre } from "../../apps/client/src/skins/goldmend-fx";
import { headBack } from "../../apps/client/src/skins/head-seat";
import {
  SEAL_ACROSS,
  sealAcross,
} from "../../apps/client/src/skins/seal-place";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { mainShape, svgPoints } from "../../apps/client/src/skins/svg-points";
import { isRedrawn } from "./redrawn-mythicals";

/**
 * A Goldmend restyles its champion's own shapes, found by their marks
 * (art/marks.ts): a redesigned drawing without them loses its gold in
 * silence. So the new drawings carry what today's do, in every view.
 */
const IDS = Object.keys(GOLDMEND_LOOK) as CharacterId[],
  VIEWS = ["down", "left", "right", "up"] as const;
type View = (typeof VIEWS)[number];

const layersOf = (id: CharacterId, dir: View, stage: number, on: boolean) => {
  useRedesign(id, on ? POLISHED[id]! : null);
  return creatureLayers(id, dir, "normal", { skin: `${id}-goldmend`, stage })
    .layers;
};
/** The steps, pieces and emblems a view shows. */
const shown = (layers: Record<CreaturePart, string>) =>
  [
    ...new Set(
      [
        ...Object.values(layers)
          .join("")
          .matchAll(
            /data-(?:gm|gm-piece|gm-held|goldmend-piece|gm-candle|goldmend-crown)="([\w-]+)"/g,
          ),
      ].map(([, name]) => name),
    ),
  ].sort();
/** The middle of a layer's main shape, on the canvas. */
const middle = (svg: string) => {
  const xs = mainShape(svg)!.map(([x]) => x),
    ys = mainShape(svg)!.map(([, y]) => y);
  return [
    (Math.min(...xs) + Math.max(...xs)) / 2,
    (Math.min(...ys) + Math.max(...ys)) / 2,
  ];
};

afterEach(() => {
  for (const id of IDS) useRedesign(id, null);
});

describe("a redesigned champion's Goldmend", () => {
  // One drawn anew has none of today's (redrawn-mythicals.test.ts).
  const restyled = IDS.filter((id) => !isRedrawn(`${id}-goldmend`));
  it.each(restyled)("shows on %s all the gold today's drawing shows", (id) => {
    for (const dir of VIEWS)
      for (const stage of [1, 2, 3])
        expect(
          shown(layersOf(id, dir, stage, true)),
          `${id} ${dir} stage ${stage}`,
        ).toEqual(
          expect.arrayContaining(shown(layersOf(id, dir, stage, false))),
        );
  });

  it.each(restyled)("draws %s's halo over every part of the head", (id) => {
    const on: CreaturePart = ANIMATED_CRESTS.has(id) ? "hat" : "flame";
    for (const dir of VIEWS) {
      const layers = layersOf(id, dir, 3, true),
        order = dir === "down" ? creatureParts : profilePartOrder(dir, id);
      if (!Object.values(layers).join("").includes("data-halo")) continue;
      expect(layers[on], `${id} ${dir}`).toContain('data-halo="near"');
      for (const part of ["head", "ears", "earFar", "eyes"] as const) {
        expect(layers[part], `${id} ${dir} ${part}`).not.toContain("data-halo");
        if (order.includes(part) && layers[part])
          expect(
            order.indexOf(on),
            `${id} ${dir}: the halo over ${part}`,
          ).toBeGreaterThan(order.indexOf(part));
      }
    }
  });

  it("puts each new piece where the part it replaces was", () => {
    // Coilemur's planet by its ear: it sat on its eye while the box of the
    // magnet it replaces, drawn with H and V, was misread.
    for (const dir of VIEWS)
      expect(
        middle(layersOf("coilemur", dir, 2, true).flame)[1],
        `coilemur ${dir}`,
      ).toBeLessThan(50);
    // Glacelle's flaps one on each side: the mirrored one lay on the other.
    for (const dir of ["down", "up"] as const) {
      const { armL, armR } = layersOf("glacelle", dir, 2, true);
      expect(middle(armL)[0], `glacelle ${dir} armL`).toBeLessThan(80);
      expect(middle(armR)[0], `glacelle ${dir} armR`).toBeGreaterThan(120);
    }
    // Behind it when it looks left, and behind it when it looks right.
    expect(
      middle(layersOf("glacelle", "left", 2, true).armR)[0],
    ).toBeGreaterThan(110);
    expect(middle(layersOf("glacelle", "right", 2, true).armR)[0]).toBeLessThan(
      90,
    );
  });

  it("leaves Astrabun's lit moon where its own moon is", () => {
    const moonOf = (stage: number) =>
      mainShape(
        /<path\b[^>]*-moon\)"[^>]*\/>/.exec(
          layersOf("astrabun", "left", stage, true).flame,
        )![0],
      )!;
    const lit = layersOf("astrabun", "left", 3, true).flame,
      at = lit.indexOf("-moon)");
    expect(at).toBeGreaterThan(0);
    // The group it shrinks in turns about the moon's own middle.
    const [, cx, cy] =
      /translate\(([\d.]+) ([\d.]+)\) scale\([\d.]+\) translate/.exec(lit)!;
    const xs = moonOf(3).map(([x]) => x),
      ys = moonOf(3).map(([, y]) => y);
    expect(+cx).toBeCloseTo((Math.min(...xs) + Math.max(...xs)) / 2, 0);
    expect(+cy).toBeCloseTo((Math.min(...ys) + Math.max(...ys)) / 2, 0);
  });
});

describe("Cindrake's flame feathers", () => {
  /** The left edge of a shape at a height, between its points. */
  const leftAt = (shape: readonly (readonly number[])[], y: number) =>
    Math.min(
      ...shape.flatMap(([x, py], i) => {
        const [nx, ny] = shape[(i + 1) % shape.length];
        if (Math.min(py, ny) > y || Math.max(py, ny) < y) return [];
        return ny === py ? [x, nx] : [x + ((y - py) / (ny - py)) * (nx - x)];
      }),
    );

  it("stand whole in front of the big horns in profile", () => {
    const { flame, earFar } = layersOf("cindrake", "left", 3, true);
    const horn = mainShape(earFar)!,
      top = Math.min(...horn.map(([, y]) => y));
    // The head layers are one profile's width wide (creature-profile.ts).
    const feathers = svgPoints(flame)
      .map(([x, y]) => [x * 1.08 - 8, y])
      .filter(([, y]) => y > top && y < 47);
    expect(feathers.length).toBeGreaterThan(5);
    for (const [x, y] of feathers)
      expect(x, `feather at height ${y}`).toBeLessThan(leftAt(horn, y));
  });
});

describe("the wheel behind a redesigned back", () => {
  it("stands back as far as the head grew, and nowhere else today", () => {
    expect(headBack("glacelle")).toBe(0);
    useRedesign("glacelle", POLISHED.glacelle!);
    const more = headBack("glacelle");
    expect(more).toBeGreaterThan(3);
    expect(sealAcross({ headBack: more })).toBe(SEAL_ACROSS + more);
    expect(sealAcross({})).toBe(SEAL_ACROSS);
    const at = { headX: 200, headY: 60, y: 300, sc: 1 } as FxContext;
    // Behind it whichever way it faces, and still centered from the front.
    for (const [angle, side] of [
      [0, -1],
      [Math.PI, 1],
      [Math.PI / 2, 0],
    ])
      expect(
        haloCentre({ ...at, angle, headBack: more }).x -
          haloCentre({ ...at, angle }).x,
      ).toBeCloseTo(side * more);
  });

  it("clears Duskveil's hood, which was as deep before", () => {
    expect(headBack("duskveil")).toBe(0);
    useRedesign("duskveil", POLISHED.duskveil!);
    useRedesign("mystowl", POLISHED.mystowl!);
    // As much room as the other round heads get, measured the same way.
    expect(headBack("duskveil")).toBeGreaterThan(headBack("mystowl") - 0.5);
    expect(headBack("duskveil")).toBeLessThan(headBack("mystowl") + 0.5);
  });
});

describe("reading a drawing's shapes", () => {
  it("follows across and down lines", () => {
    expect(svgPoints('<path d="M127 56V46Q127 35 138 35H142"/>')).toEqual([
      [127, 56],
      [127, 46],
      [127, 35],
      [138, 35],
      [142, 35],
    ]);
  });

  it("puts the main shape through every group round it", () => {
    const [[x, y]] = mainShape(
      '<g transform="matrix(.5 0 0 .5 10 20)"><g><defs><path d="M0 0"/></defs></g><g transform="translate(200 0) scale(-1 1)"><path d="M60 40"/></g></g>',
    )!;
    expect([x, y]).toEqual([80, 40]);
    const [[tx, ty]] = mainShape(
      '<g transform="rotate(90 10 10)"><path d="M20 10"/></g>',
    )!;
    expect(tx).toBeCloseTo(10);
    expect(ty).toBeCloseTo(20);
  });

  it("restyles a wing and the mirrored wing inside its group apart", () => {
    const wing = (id: string) => mark(`<path d="${id}"/>`, "lobe");
    const out = restyleGroups(
      `<g a="1">${wing("M1 1")}<g b="1">${wing("M2 2")}</g></g>`,
      "lobe",
      (content, marks) => `${content}[${marks.map((m) => m.d).join()}]`,
    );
    expect(out).toBe(
      `<g a="1">${wing("M1 1")}<g b="1">${wing("M2 2")}[M2 2]</g>[M1 1]</g>`,
    );
  });
});
