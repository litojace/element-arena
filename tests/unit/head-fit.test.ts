import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { HEAD } from "../../apps/client/src/skins/skin-art";
import { HEAD_SHAPE } from "../../apps/client/src/skins/head-shape";
import {
  headSpan,
  onWrapBand,
  wrapBandPath,
} from "../../apps/client/src/skins/head-fit";

// Headwear sits on the head, not in it (owner, 4 Dec): bands and circlets
// once looked laid across the middle of the forehead and of the back of the
// head, a short arc whose ends stopped inside the head. head-fit.ts draws
// them from each champion's measured outline (head-shape.ts); these checks
// keep that geometry honest. costume-fit.spec.ts checks the table against
// the art and keeps every piece off the eyes.

const ids = Object.keys(CHARACTERS) as CharacterId[];
const VIEWS = [
  { view: "down", side: 0, back: false },
  { view: "left", side: -1, back: false },
  { view: "right", side: 1, back: false },
  { view: "up", side: 0, back: true },
] as const;
const nums = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe("head bands wrap the head", () => {
  for (const id of ids) {
    if (id === "duskveil") continue; // its head is a lantern's teardrop: no band rings it
    it(`${id}: a band meets the outline on both sides and curves round the skull`, () => {
      for (const v of VIEWS) {
        const k = { id, side: v.side, back: v.back };
        const o = HEAD_SHAPE[id][v.view];
        // A band a third of the way from the skull's top to the brow.
        const y = o.top + (o.brow - o.top) * 0.35;
        const [x0, , , , x1, end] = nums(wrapBandPath(k, y, 5));
        const [a, b] = headSpan(k, end);
        // Its ends sit on the head's own line, not inside the head.
        expect(Math.abs(x0 - a), `${id} ${v.view} left end`).toBeLessThan(1.5);
        expect(Math.abs(x1 - b), `${id} ${v.view} right end`).toBeLessThan(1.5);
        // From the front and behind its middle hangs below its ends (a ring
        // round a ball seen from a little above), never arched up across
        // the forehead like a pasted-on strip.
        const [, mid] = onWrapBand(k, y, 5, 0);
        const [, left] = onWrapBand(k, y, 5, -1);
        if (!v.side)
          expect(mid, `${id} ${v.view} curve`).toBeGreaterThan(left + 2);
        // And it stays above the eyes.
        expect(mid + 2.5, `${id} ${v.view} above the brow`).toBeLessThan(
          o.brow,
        );
      }
    });
  }
});

describe("the head table", () => {
  it("has every champion and view, with the brow below the skull's top", () => {
    for (const id of ids)
      for (const v of VIEWS) {
        const o = HEAD_SHAPE[id][v.view];
        expect(o.brow, `${id} ${v.view}`).toBeGreaterThan(o.top + 10);
        expect(o.rows.split(" ").length).toBeGreaterThan(20);
      }
  });

  // HEAD (skin-art.ts) is where designs anchor headwear (`k.ht`), to within
  // a few units of the skull. Where it
  // sits well below the real skull, a hat drawn from it sinks into the
  // head: Mossloth's sits 12 units low, so its designs measure from
  // `skullTop` instead (Cindrake's sits 7 low from behind only, where its
  // crest is drawn behind the head). A new gap must be handled the same
  // way, then listed.
  const LOW_ANCHOR: Partial<
    Record<CharacterId, Partial<Record<string, number>>>
  > = {
    mossloth: { down: 12, left: 11, right: 11, up: 12 },
    cindrake: { up: 7 },
    // Its leaf crown is part of its head's outline; its headwear sits among
    // the leaves, as a hat sits in hair, and reads worn (checked by eye).
    pangrove: { down: 12.5, left: 11.5, right: 11.5, up: 10.5 },
  };
  it("matches the head-top anchors designs draw from, but for the known gaps", () => {
    for (const id of ids) {
      if (id === "duskveil") continue; // its anchor is the teardrop's tip
      for (const v of VIEWS) {
        const gap = HEAD[id][v.view].top - HEAD_SHAPE[id][v.view].top;
        expect(
          Math.abs(gap - (LOW_ANCHOR[id]?.[v.view] ?? 0)),
          `${id} ${v.view}`,
        ).toBeLessThanOrEqual(5);
      }
    }
  });
});

describe("Legendary head bands go through head-fit", () => {
  // The pasted-strip shape: from (x - w, y + 2) arched up through (x, y - 7
  // or y - 8) to (x + w, y + 2), its ends wherever w left them. Only a band
  // round a hat, which follows the hat's own edge, may still draw it.
  const PASTED =
    /M\$\{x - ww?\} \$\{y \+ 2\}Q\$\{x\} \$\{y - [78]\} \$\{x \+ ww?\} \$\{y \+ 2\}/g;
  const FILES = [
    "modern-sun",
    "modern-mex",
    "modern-hua",
    "modern-wa",
    "modern-viet",
    "legend-details-vietlegend",
  ];
  it("draws no Legendary head band as a strip pasted on the forehead", () => {
    for (const f of FILES) {
      const src = readFileSync(
        new URL(`../../apps/client/src/skins/${f}.ts`, import.meta.url),
        "utf8",
      );
      const allowed = f === "modern-sun" ? 1 : 0; // hatBand
      expect((src.match(PASTED) ?? []).length, f).toBe(allowed);
    }
  });
});
