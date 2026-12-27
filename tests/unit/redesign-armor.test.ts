import type { CharacterId } from "@arena/shared";
import "../../apps/client/src/animation/rig-drawings";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureLayers,
  type ArmPose,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawClassic } from "./classic-cast";
import { drawOlder } from "./older-drawing";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

/** The Mythic armor and the Nova Vanguard pads on a redesigned body. */
const drawn: CharacterId[] = [];
function redesign(id: CharacterId) {
  drawn.push(id);
  useRedesign(id, POLISHED[id]!);
}
afterEach(() => {
  for (const id of drawn.splice(0)) useRedesign(id, null);
});
type View = "down" | "left" | "right" | "up";
const layers = (id: CharacterId, dir: View, skin: string, pose?: ArmPose) =>
  creatureLayers(
    id,
    dir,
    "normal",
    { skin: `${id}-${skin}`, stage: 3 },
    false,
    pose,
  ).layers;

/** The rune print's plate seam: one black line across the whole picture. */
const SEAM = /d="M0 \d+Q100 \d+ 200 \d+" stroke="#000000"/;
const MYTHICS = Object.keys(SKIN_ART).filter(
  (skin) => SKIN_ART[skin].pattern?.kind === "runes",
);

const PAD = 'data-piece="shoulder-pad"';
/** Each padded suit, and the layer its pads are on today. */
const PADDED = ["wombolder", "pangrove", "halcyra"] as const;
const holds = (all: Partial<Record<CreaturePart, string>>, mark: string) =>
  Object.entries(all)
    .filter(([, svg]) => svg?.includes(mark))
    .map(([part]) => part)
    .sort();

describe("Mythic runes on a redesigned body", () => {
  it("covers every champion's Mythic", () => expect(MYTHICS).toHaveLength(18));
  it.each(MYTHICS)("%s: no seam runs level across it", (skin) => {
    const [id, ...rest] = skin.split("-");
    const look = (dir: View) =>
      Object.values(layers(id as CharacterId, dir, rest.join("-"))).join("");
    expect(look("down"), "today").toMatch(SEAM);
    redesign(id as CharacterId);
    for (const dir of ["down", "left", "up"] as const)
      expect(look(dir), dir).not.toMatch(SEAM);
  });
});

describe("Nova Vanguard's shoulder pads", () => {
  drawOlder(...PADDED.map((id) => `${id}-nova-vanguard`));

  it.each(PADDED)("%s: lie on the arms, behind the head", (id) => {
    expect(holds(layers(id, "down", "nova-vanguard"), PAD)).toEqual([]);
    redesign(id);
    expect(holds(layers(id, "down", "nova-vanguard"), PAD)).toEqual([
      "armL",
      "armR",
    ]);
    for (const dir of ["left", "right"] as const)
      expect(holds(layers(id, dir, "nova-vanguard"), PAD), dir).toEqual([
        "armR",
      ]);
  });

  it.each(["wombolder", "pangrove"] as const)(
    "%s: stay at the shoulder of a raised arm",
    (id) => {
      redesign(id);
      for (const dir of ["down", "left"] as const) {
        const svg = layers(id, dir, "nova-vanguard", "raised").armR!;
        const moved = new RegExp(
          `translate\\(([\\d.]+) ([\\d.]+)\\) rotate\\([-\\d.]+\\) translate\\([-\\d. ]+\\)"><g[^>]*><g ${PAD}`,
        ).exec(svg);
        expect(moved, dir).not.toBeNull();
        // The raised arm's root, not its paw high beside the head.
        expect(+moved![2], dir).toBeGreaterThan(125);
        expect(+moved![1], dir).toBeLessThan(135);
      }
    },
  );
});
