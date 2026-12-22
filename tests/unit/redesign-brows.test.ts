import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";

const IDS = Object.keys(CHARACTERS) as CharacterId[];

/** Its eyes are further apart, on a wider head. */
const WIDE_HEAD: readonly CharacterId[] = ["sunbara"];

afterEach(() => {
  for (const id of IDS) useRedesign(id, null);
});

/** The two ends of each fighting brow, in the face's own units. */
const brows = (id: CharacterId, dir: "down" | "left") =>
  [
    ...creatureSvgRenderer(
      id,
      dir,
      "focus",
    )("eyes").matchAll(
      /M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" stroke="[^"]+" stroke-width="4\.4"/g,
    ),
  ].map((m) => m.slice(1).map(Number));

describe("a redesigned champion's fighting brows", () => {
  it.each(IDS)("%s: are short, so they stay on the face", (id) => {
    const today = brows(id, "down");
    useRedesign(id, POLISHED[id]!);
    const front = brows(id, "down");
    expect(front).toHaveLength(2);
    const length = ([x1, y1, x2, y2]: number[]) => Math.hypot(x2 - x1, y2 - y1);
    for (const [i, brow] of front.entries())
      expect(length(brow)).toBeLessThan(length(today[i]) * 0.8);
    // The outer ends are clear of the ears and the edge of the head.
    const edge = WIDE_HEAD.includes(id) ? 66 : 71;
    expect(front[0][0]).toBeGreaterThan(edge);
    expect(front[1][0]).toBeLessThan(200 - edge);
  });
});
