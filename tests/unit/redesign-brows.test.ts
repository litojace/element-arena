import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { drawClassic } from "./classic-cast";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

const IDS = Object.keys(CHARACTERS) as CharacterId[];

/** Its eyes are further apart, on a wider head. */
const WIDE_HEAD: readonly CharacterId[] = ["sunbara"];

afterEach(() => {
  for (const id of IDS) useRedesign(id, null);
});

/** The two ends of each fighting brow, in the face's own units, by weight. */
const brows = (id: CharacterId, dir: "down" | "left", weight: number) =>
  [
    ...creatureSvgRenderer(
      id,
      dir,
      "focus",
    )("eyes").matchAll(
      /M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" stroke="([^"]+)" stroke-width="([\d.]+)" stroke-linecap="round" fill="none"/g,
    ),
  ]
    .filter((m) => Number(m[6]) === weight)
    .map((m) => ({ ends: m.slice(1, 5).map(Number), ink: m[5] }));
/** Today's brow, and the new one. */
const [TODAY, NEW] = [4.4, 3.4];
/** Clear coat between the lid's edge and the brow over it, at least. */
const STRIP = 2.4;
/** The lid's edge: its weight (2.6, at the game's 0.8), and its curve. */
const EDGE = 2.08;
const EDGE_PATH =
  /<path d="M([\d.]+) ([\d.]+)Q([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)" stroke-width="2.08" stroke-linecap="round" fill="none"\/>/g;
/** A closed eye: it has no lid to lower. */
const CLOSED: readonly CharacterId[] = ["sunbara"];
/** Eyes that glow, in a dark hood or mask: their brows glow too. */
const GLOWS: readonly CharacterId[] = ["duskveil", "shadopus"];

describe("a redesigned champion's fighting brows", () => {
  it.each(IDS)("%s: are short, so they stay on the face", (id) => {
    const today = brows(id, "down", TODAY);
    useRedesign(id, POLISHED[id]!);
    const front = brows(id, "down", NEW);
    expect(front).toHaveLength(2);
    const length = ({ ends: [x1, y1, x2, y2] }: { ends: number[] }) =>
      Math.hypot(x2 - x1, y2 - y1);
    for (const [i, brow] of front.entries())
      expect(length(brow)).toBeLessThan(length(today[i]) * 0.8);
    // The outer ends are clear of the ears and the edge of the head.
    const edge = WIDE_HEAD.includes(id) ? 66 : 71;
    expect(front[0].ends[0]).toBeGreaterThan(edge);
    expect(front[1].ends[0]).toBeLessThan(200 - edge);
  });

  it.each(IDS.filter((id) => !GLOWS.includes(id) && !CLOSED.includes(id)))(
    "%s: come down as a lid the eye is cut along",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      for (const dir of ["down", "left"] as const) {
        const art = creatureSvgRenderer(id, dir, "focus")("eyes");
        const dark = brows(id, dir, NEW),
          edges = [...art.matchAll(EDGE_PATH)];
        expect(edges).toHaveLength(dark.length);
        expect(art.match(/<g clip-path="url\(#lid/g)).toHaveLength(dark.length);
        // Outside the cut eye there is only its lid's edge and the brow, both in
        // the eye's own ink: the face itself shows over the lid, never a patch.
        const outside = art
          .replace(/<clipPath.*?<\/clipPath>/g, "")
          .replace(/<g clip-path="url\(#lid.*?<!--\/lid--><\/g>/g, "");
        expect(outside.match(/<(path|ellipse|circle)/g)).toHaveLength(
          dark.length * 2,
        );
        for (const [i, edge] of edges.entries()) {
          const [x1, y1, cx, cy, x2, y2] = edge.slice(1, 7).map(Number);
          const lidAt = (x: number) => {
            for (let t = 0; t <= 1; t += 0.01) {
              const u = 1 - t;
              const at = u * u * x1 + 2 * u * t * cx + t * t * x2;
              if (x1 < x2 ? at >= x : at <= x)
                return u * u * y1 + 2 * u * t * cy + t * t * y2;
            }
            return y2;
          };
          const [bx1, by1, bx2, by2] = dark[i].ends;
          for (const t of [0, 0.5, 1]) {
            const x = bx1 + (bx2 - bx1) * t,
              y = by1 + (by2 - by1) * t;
            expect(lidAt(x) - y - (EDGE + NEW) / 2).toBeGreaterThanOrEqual(
              STRIP,
            );
          }
        }
      }
    },
  );
});
