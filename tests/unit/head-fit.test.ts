import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { HEAD } from "../../apps/client/src/skins/skin-art";
import { HEAD_SHAPE } from "../../apps/client/src/skins/head-shape";
import {
  coneOn,
  hatOn,
  headBottom,
  headMiddle,
  headSpan,
  SKULL_ABOVE_BROW,
  SKULL_BELOW_BROW,
  onWrapBand,
  wrapBandPath,
  type HatOptions,
} from "../../apps/client/src/skins/head-fit";
import { PROFILE_HEAD_WIDTH } from "../../apps/client/src/creature-profile";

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
/**
 * Where a point drawn on a head layer lands in the finished picture: in
 * profile those layers are drawn 8% wider about x = 100 (creatureLayers),
 * and the outline is measured after that.
 */
const drawn = (side: number, x: number) =>
  side ? 100 + (x - 100) * PROFILE_HEAD_WIDTH : x;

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
        // Its ends sit on the head's own line, not inside the head, nor
        // past it (in profile they once poked 2 to 4 units outside it).
        expect(
          Math.abs(drawn(v.side, x0) - a),
          `${id} ${v.view} left end`,
        ).toBeLessThan(1.5);
        expect(
          Math.abs(drawn(v.side, x1) - b),
          `${id} ${v.view} right end`,
        ).toBeLessThan(1.5);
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

// A hat is worn, not laid on the head (owner, 9 Dec: the Mariachi's sombrero
// sat halfway down the head in profile, its crown a third of the skull's
// width, bare scalp between crown and brim). `hatOn` builds a hat from the
// head's measured outline in each view; these checks hold it to that for
// every champion, view and kind of hat. costume-fit.spec.ts checks the
// pictures: no scalp above any piece marked as a worn hat.
describe("a hat is worn on the head", () => {
  const KINDS: Record<string, HatOptions> = {
    "a sombrero": { depth: 9, rise: 32, taper: 0.46, round: 9, brim: 27 },
    "a fedora": { depth: 9, rise: 19, taper: 0.76, round: 6, brim: 15 },
    "a cap": { depth: 8, rise: 21, taper: 0.82, round: 9, brim: 0 },
    "a small hat on the crown": {
      depth: 3.2,
      rise: 21,
      taper: 0.9,
      round: 3,
      brim: 8,
    },
    "a tall narrow hat": { depth: 5.5, rise: 26, taper: 1.04, round: 2 },
  };
  for (const id of ids) {
    if (id === "duskveil") continue; // its hood's tip comes out through a hat: below
    it(`${id}: the crown covers the skull and the brim stays above the brow, in every view`, () => {
      for (const v of VIEWS)
        for (const [kind, o] of Object.entries(KINDS)) {
          const k = { id, side: v.side, back: v.back };
          const shape = HEAD_SHAPE[id][v.view];
          const hat = hatOn(k, o);
          const at = `${id} ${v.view} ${kind}`;
          // Its opening is the head's own width where it sits: its ends on
          // the outline, never inside the head.
          const [a, b] = headSpan(k, hat.y);
          expect(
            hat.x - hat.r,
            `${at}: left of the opening`,
          ).toBeLessThanOrEqual(a);
          expect(
            hat.x + hat.r,
            `${at}: right of the opening`,
          ).toBeGreaterThanOrEqual(b);
          expect(hat.r * 2, `${at}: no wider than the head there`).toBeLessThan(
            b - a + 4,
          );
          // It is pulled down onto the head, not floating over it.
          expect(hat.y, `${at}: sits on the head`).toBeGreaterThan(
            shape.top + 2.5,
          );
          // The crown's top clears the skull, and every row of skull above
          // the brim line is inside the crown: no scalp beside it.
          expect(hat.top, `${at}: the crown's top`).toBeLessThan(shape.top - 1);
          for (let y = shape.top + 0.5; y < hat.y; y += 0.5) {
            const [l, r] = headSpan(k, y);
            const [cl, cr] = hat.edges(hat.y - y);
            expect(
              cl,
              `${at}: scalp left of the crown at y ${y}`,
            ).toBeLessThanOrEqual(l + 0.05);
            expect(
              cr,
              `${at}: scalp right of the crown at y ${y}`,
            ).toBeGreaterThanOrEqual(r - 0.05);
          }
          // The brim's lowest point stays above the eyes.
          expect(
            hat.y + hat.brimRy,
            `${at}: the brim over the brow`,
          ).toBeLessThan(shape.brow);
          // And it is one ring round the opening, wider than the head.
          if (o.brim)
            expect(hat.brimR).toBeGreaterThan((b - a) / 2 + o.brim - 0.5);
        }
    });
    it(`${id}: a cone hat's sides clear the skull all the way up`, () => {
      for (const v of VIEWS) {
        const k = { id, side: v.side, back: v.back };
        const shape = HEAD_SHAPE[id][v.view];
        const cone = coneOn(k, { depth: 12, lift: 6, brim: 6 });
        expect(cone.top).toBeLessThan(shape.top - 3);
        expect(cone.y + cone.sag).toBeLessThan(shape.brow);
        for (let y = shape.top + 0.5; y < cone.y; y += 0.5) {
          const [l, r] = headSpan(k, y);
          const half = (cone.w * (y - cone.top)) / (cone.y - cone.top);
          expect(
            cone.x - half,
            `${id} ${v.view} left at y ${y}`,
          ).toBeLessThanOrEqual(l + 0.1);
          expect(
            cone.x + half,
            `${id} ${v.view} right at y ${y}`,
          ).toBeGreaterThanOrEqual(r - 0.1);
        }
      }
    });
  }
  it("duskveil: a hat threaded on its hood is as wide as the hood where it sits", () => {
    for (const v of VIEWS) {
      const k = { id: "duskveil" as const, side: v.side, back: v.back };
      const hat = hatOn(k, {
        y: 41,
        rise: 19,
        taper: 0.76,
        round: 6,
        brim: 16,
        through: true,
      });
      const [a, b] = headSpan(k, hat.y);
      expect(hat.x - hat.r, v.view).toBeLessThanOrEqual(a);
      expect(hat.x + hat.r, v.view).toBeGreaterThanOrEqual(b);
      expect(hat.y + hat.brimRy, v.view).toBeLessThan(
        HEAD_SHAPE.duskveil[v.view].brow,
      );
    }
  });
  it("marks its pieces as a worn hat, and un-widens them in profile", () => {
    const front = hatOn(
      { id: "auralynx", side: 0, back: false },
      KINDS["a fedora"],
    );
    const side = hatOn(
      { id: "auralynx", side: -1, back: false },
      KINDS["a fedora"],
    );
    expect(front.wrap("<path/>")).toBe('<g data-hat="worn"><path/></g>');
    expect(side.wrap("<path/>")).toMatch(
      /^<g data-hat="worn" transform="matrix\(0\.92593 0 0 1 7\.407 0\)">/,
    );
    expect(front.drape("<path/>")).toBe("<path/>");
    expect(side.drape("<path/>")).not.toContain("data-hat");
  });
});

describe("brimmed hats go through hatOn", () => {
  // The pasted hat: a brim ellipse and a narrow crown drawn from one centre
  // point (k.hx, k.ht), whatever the head's width there. Each line below is
  // one that drew a hat that way before; none may come back.
  const PASTED = [
    // The old hatShape(k, w, h, y, ...): a width, a height and a y.
    /hatShape\(k, \d/,
    // A brim ellipse centred on the anchor, its crown 26 to 32 wide.
    /<ellipse cx="\$\{x\}" cy="\$\{y\}" rx="\$\{ww?\}" ry="\$\{(k\.side \? \d+ : \d+|ry)\}" fill="[^"]*"[^`]*`\s*\+\s*k\.path\(\s*`M\$\{x - 1[0-6]\}/,
  ];
  const FILES = [
    "modern-designs",
    "modern-campus",
    "modern-idol",
    "modern-kit",
    "modern-racing",
    "modern-rain",
    "modern-stars",
    "modern-mex",
    "modern-han",
    "modern-hua",
    "modern-pirates",
    "legend-details-stars",
    "legend-details-pirates",
  ];
  it("draws no hat as a brim and a narrow crown pasted at the anchor", () => {
    for (const f of FILES) {
      const src = readFileSync(
        new URL(`../../apps/client/src/skins/${f}.ts`, import.meta.url),
        "utf8",
      );
      for (const re of PASTED) expect(re.test(src), `${f}: ${re}`).toBe(false);
    }
  });
});

describe("the middle of the head", () => {
  // A Goldmend's back halo centres here (owner, 15 Dec). It is the middle of
  // the head's round, the face and skull, measured from the front.
  const front = (id: CharacterId) => ({ id, side: 0, back: false });
  it("is halfway down each champion's measured head", () => {
    for (const id of ids) {
      if (id === "duskveil" || id === "shadopus") continue;
      const o = HEAD_SHAPE[id].down;
      expect(headMiddle(id), id).toBe((o.top + headBottom(front(id))) / 2);
    }
  });
  it("leaves out a hood or crown that rises above the head's round", () => {
    // Duskveil's hood and Shadopus's crown reach past SKULL_ABOVE_BROW over
    // the brow; Duskveil's measured head also stops short below it.
    for (const id of ["duskveil", "shadopus"] as const) {
      const o = HEAD_SHAPE[id].down;
      const top = Math.max(o.top, o.brow - SKULL_ABOVE_BROW);
      const bottom = Math.max(headBottom(front(id)), o.brow + SKULL_BELOW_BROW);
      expect(top, id).toBeGreaterThan(o.top);
      expect(headMiddle(id), id).toBe((top + bottom) / 2);
    }
  });
  it("lies near the brow line for everyone", () => {
    for (const id of ids) {
      const { brow } = HEAD_SHAPE[id].down;
      expect(headMiddle(id), id).toBeGreaterThan(brow - 15);
      expect(headMiddle(id), id).toBeLessThan(brow + 20);
    }
  });
});
