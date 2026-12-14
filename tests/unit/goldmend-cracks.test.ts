import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import {
  CRACK,
  CRACKS_AT,
  crackLines,
  crackShare,
  mainShape,
  type Pt,
} from "../../apps/client/src/skins/goldmend-cracks";
import { GOLDMEND_ART } from "../../apps/client/src/skins/goldmend-art";
import { GLAZE } from "../../apps/client/src/skins/goldmend-look";

/**
 * The Goldmend's gold cracks (owner, 14 Dec: "làm đường nứt vàng đậm hơn";
 * lead's review, 14 Dec): bold amber lines with a dark edge that wander,
 * taper to a point and branch now and then; 5, 8 and 11 of them at the
 * stages, every one on a part seen from the front, the earlier ones kept
 * where they were; glowing at Stage III.
 */
const IDS = Object.keys(GOLDMEND_ART).map(
  (skin) => skin.replace(/-goldmend$/, "") as CharacterId,
);
const front = (id: CharacterId, stage: number) =>
  creatureLayers(id, "down", "normal", { skin: `${id}-goldmend`, stage })
    .layers;
const parts = (id: CharacterId) =>
  GOLDMEND_ART[`${id}-goldmend`].pattern!.parts!;
/** The gold of the cracks on a part's layer (one path per line). */
const golds = (layer: string) =>
  [
    ...layer.matchAll(
      new RegExp(
        `<path d="([^"]+)" fill="${GLAZE.amber}" stroke="none"/>`,
        "g",
      ),
    ),
  ].map((m) => m[1]);

describe("Goldmend cracks", () => {
  it.each(IDS)("shares at most 5, 8 and 11 cracks over %s's front", (id) => {
    for (const stage of [1, 2, 3]) {
      const layers = front(id, stage);
      const share = crackShare(
        parts(id).filter((p) => layers[p]),
        stage,
      );
      const total = [...share.values()].reduce((a, b) => a + b, 0);
      expect(total, `${id} ${stage}`).toBeLessThanOrEqual(CRACKS_AT[stage]);
      for (const p of ["head", "armL", "armR", "legL", "legR"] as const)
        expect(share.get(p) ?? 0, `${id} ${stage} ${p}`).toBeLessThanOrEqual(1);
      for (const [part, n] of share)
        if (n)
          expect(layers[part], `${id} ${stage} ${part}`).toContain(
            `data-crack="${part}"`,
          );
    }
  });

  // Lumoth's wing cracks, its wings gilded instead, went onto its lap: six
  // bunched there at Stage III (lead's review, 14 Dec).
  it("never passes a part's share on to the parts left", () => {
    const all = [
      "head",
      "body",
      "armL",
      "armR",
      "legL",
      "legR",
      "tail",
    ] as const;
    for (const stage of [1, 2, 3]) {
      const full = crackShare(all, stage);
      for (const left of [
        ["body", "head"],
        ["body"],
        ["body", "armL", "armR"],
      ] as const) {
        const share = crackShare(left, stage);
        for (const p of left)
          expect(share.get(p) ?? 0, `${left} ${stage} ${p}`).toBe(
            full.get(p) ?? 0,
          );
      }
    }
  });

  it.each(IDS)("keeps %s's earlier cracks where they were", (id) => {
    const one = front(id, 1),
      three = front(id, 3);
    for (const part of parts(id))
      for (const d of golds(one[part]))
        expect(golds(three[part]), `${id} ${part}`).toContain(d);
  });

  it("draws each line tapering to a fine tip at both ends, with bends", () => {
    const lines = Object.values(front("lumoth", 3)).flatMap(golds);
    expect(lines.length).toBeGreaterThanOrEqual(5);
    const pt = (p: string) => p.trim().split(" ").map(Number);
    const gap = (a: string, b: string) => {
      const [x, y] = pt(a),
        [u, v] = pt(b);
      return Math.hypot(x - u, y - v);
    };
    for (const d of lines) {
      const pts = d.replace(/[MZ]/g, "").split("L");
      const half = pts.length / 2;
      // Both sides come within about a pixel at each end (at 2×).
      expect(gap(pts[0], pts[pts.length - 1]), d).toBeLessThanOrEqual(0.6);
      expect(gap(pts[half - 1], pts[half]), d).toBeLessThanOrEqual(0.6);
      // At least one bend (a short crack or a branch has one or two).
      expect(half, d).toBeGreaterThanOrEqual(3);
    }
  });

  // A tip's width came out NaN where sin(π) is a hair below 0, so the line
  // vanished from the picture.
  it.each(IDS)("draws %s's cracks with numbers only", (id) => {
    for (const dir of ["down", "left", "right", "up"] as const)
      for (const stage of [1, 2, 3]) {
        const { layers } = creatureLayers(id, dir, "normal", {
          skin: `${id}-goldmend`,
          stage,
        });
        expect(
          Object.values(layers).join(""),
          `${id} ${dir} ${stage}`,
        ).not.toContain("NaN");
      }
  });

  it("branches about half the cracks", () => {
    const count = (re: RegExp) =>
      IDS.flatMap((id) => {
        const layers = front(id, 3);
        return parts(id).map((p) => (layers[p].match(re) ?? []).length);
      }).reduce((a, b) => a + b, 0);
    // Every gold line, and every crack's light core (one a crack).
    const lines = count(new RegExp(`fill="${GLAZE.amber}" stroke="none"`, "g"));
    const cracks = count(/fill="#fff2c4" stroke="none"/g);
    expect(cracks).toBeGreaterThan(IDS.length * CRACKS_AT[1]);
    // Arms, legs and heads never branch: under half of all.
    expect(lines).toBeGreaterThan(cracks * 1.1);
    expect(lines).toBeLessThan(cracks * 1.75);
  });

  it("draws each crack as a dark edge round a wide gold line round a light core", () => {
    const body = front("terradon", 2).body;
    const edge = body.indexOf(`fill="${GLAZE.crackEdge}"`),
      gold = body.indexOf(`fill="${GLAZE.amber}"`),
      core = body.indexOf(`fill="#fff2c4"`);
    expect(edge).toBeGreaterThanOrEqual(0);
    expect(gold).toBeGreaterThan(edge);
    expect(core).toBeGreaterThan(gold);
    // The edge shows past the gold on both sides.
    expect(CRACK.edge - CRACK.gold).toBeGreaterThanOrEqual(2);
  });

  it("lights the gold only at Stage III", () => {
    const lit = `class="lume" data-lume="pulse" data-i="4" data-color="${GLAZE.amber}"`;
    const at = (stage: number) =>
      Object.values(front("terradon", stage)).join("");
    expect(at(2)).not.toContain(lit);
    expect(at(3)).toContain(lit);
  });
});

/**
 * Head cracks (lead's review, 14 Dec: a level pair over the eyes read as
 * gold eyebrows): up and over the crown, never a mirrored pair, never
 * lying level in the brow band above the eyes.
 */
describe("Goldmend head cracks", () => {
  const DEG = 180 / Math.PI;
  const heads = IDS.flatMap((id) =>
    (["down", "left", "up"] as const).map((dir) => {
      const head = creatureLayers(id, dir, "normal").layers.head;
      return { key: `${id} ${dir}`, shape: mainShape(head)! };
    }),
  );
  /** A line's slope from level, 0 to 90 degrees. */
  const slope = ([x0, y0]: Pt, [x1, y1]: Pt) =>
    Math.abs(Math.atan2(y1 - y0, x1 - x0) * DEG) > 90
      ? 180 - Math.abs(Math.atan2(y1 - y0, x1 - x0) * DEG)
      : Math.abs(Math.atan2(y1 - y0, x1 - x0) * DEG);

  it.each(heads)(
    "runs $key's over the crown, never level in the brow band",
    ({ key, shape }) => {
      expect(shape, key).toBeTruthy();
      const band = shape.cy - shape.ry * 0.55;
      for (const { main } of crackLines("head", shape, 3, `${key}-goldmend`)) {
        const ends = [main[0], main[main.length - 1]];
        expect(slope(ends[0], ends[1]), key).toBeGreaterThanOrEqual(25);
        for (let i = 1; i < main.length; i++)
          if (main[i][1] > band || main[i - 1][1] > band)
            expect(
              slope(main[i - 1], main[i]),
              `${key} segment ${i}`,
            ).toBeGreaterThan(20);
      }
    },
  );

  it("puts one crack at most on a head, at every stage", () => {
    for (const id of IDS)
      for (const stage of [1, 2, 3])
        expect(
          crackShare(parts(id), stage).get("head") ?? 0,
        ).toBeLessThanOrEqual(1);
  });

  it.each(heads)("never mirrors two of $key's", ({ key, shape }) => {
    const lines = crackLines("head", shape, 2, `${key}-goldmend`).map(
      (l) => l.main,
    );
    for (let i = 0; i < lines.length; i++)
      for (let j = i + 1; j < lines.length; j++) {
        const [a, b] = [lines[i], lines[j]];
        const mirrored =
          Math.abs(a[0][0] - shape.cx + (b[0][0] - shape.cx)) < 3 &&
          Math.abs(a[0][1] - b[0][1]) < 3 &&
          Math.abs(
            slope(a[0], a[a.length - 1]) - slope(b[0], b[b.length - 1]),
          ) < 8;
        expect(mirrored, `${key} ${i} ${j}`).toBe(false);
      }
  });
});

/**
 * A mended crack is an even line (lead's review, 14 Dec: a longer taper
 * read as rice grains): the same width over its middle, tapering only at
 * its ends, and a short one finer.
 */
describe("Goldmend crack width", () => {
  /** Along a gold line: each point's distance from the start, and width. */
  const profile = (d: string) => {
    const pts = d
      .replace(/[MZ]/g, "")
      .split("L")
      .map((p) => p.trim().split(" ").map(Number));
    const n = pts.length / 2;
    let at = 0;
    return Array.from({ length: n }, (_, i) => {
      const [a, b] = [pts[i], pts[pts.length - 1 - i]];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (i) {
        const [c, e] = [pts[i - 1], pts[pts.length - i]];
        at += Math.hypot(
          mid[0] - (c[0] + e[0]) / 2,
          mid[1] - (c[1] + e[1]) / 2,
        );
      }
      return { at, w: Math.hypot(a[0] - b[0], a[1] - b[1]) };
    });
  };
  // Heads, arms and legs: cracks without branches, so each path is one line.
  const SMALL = ["head", "armL", "armR", "legL", "legR"] as const;
  const lines = (
    ["lumoth", "pangrove", "wombolder", "terradon"] as CharacterId[]
  ).flatMap((id) => {
    const layers = front(id, 3);
    return SMALL.flatMap((p) => golds(layers[p])).map(profile);
  });

  it("keeps each line at full width but for its last 15 percent or so", () => {
    expect(lines.length).toBeGreaterThan(8);
    for (const l of lines) {
      const len = l[l.length - 1].at,
        top = Math.max(...l.map((p) => p.w));
      let full = 0;
      for (let i = 1; i < l.length; i++)
        if (l[i].w >= top * 0.9 && l[i - 1].w >= top * 0.9)
          full += l[i].at - l[i - 1].at;
      expect(full / len).toBeGreaterThan(0.6);
    }
  });

  it("draws a short crack finer: three quarters of the width", () => {
    for (const l of lines)
      if (l[l.length - 1].at < 28)
        expect(Math.max(...l.map((p) => p.w))).toBeLessThan(CRACK.gold * 0.8);
  });
});

/**
 * A higher stage never shows fewer cracks than a lower one, in any view
 * (lead's review, 14 Dec): a crack that finds no room is left out, so the
 * count can stay level from one stage to the next, never drop.
 */
describe("Goldmend crack counts by stage", () => {
  const cracks = (id: CharacterId, dir: string, stage: number) =>
    (
      Object.values(
        creatureLayers(id, dir as "down", "normal", {
          skin: `${id}-goldmend`,
          stage,
        }).layers,
      )
        .join("")
        .match(/fill="#fff2c4" stroke="none"/g) ?? []
    ).length;
  it.each(IDS)("never drops for %s from one stage to the next", (id) => {
    for (const dir of ["down", "left", "right", "up"]) {
      const n = [1, 2, 3].map((stage) => cracks(id, dir, stage));
      expect(n[1], `${id} ${dir} II vs I: ${n}`).toBeGreaterThanOrEqual(n[0]);
      expect(n[2], `${id} ${dir} III vs II: ${n}`).toBeGreaterThanOrEqual(n[1]);
    }
  });
});
