import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureLayers,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import { neckRing } from "../../apps/client/src/skins/neck-ring";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawClassic } from "./classic-cast";
import { isRedrawn } from "./redrawn-mythicals";

drawClassic();
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

/** The skins with a collar: the Void Knights' gorget, the Mechas' chrome one. */
const COLLARED = CHAMPION_SKINS.filter(
  ({ id }) =>
    SKIN_ART[id]?.mythic || SKIN_ART[id]?.accessories?.includes("mecha-core"),
).map(({ id, champion }) => [id, champion] as const);
const VIEWS = ["down", "left", "right", "up"] as const;

describe("a collar goes round a redesigned neck", () => {
  it("there are two for each champion", () => {
    expect(COLLARED).toHaveLength(IDS.length * 2);
  });

  // A Mythical drawn anew has a collar of its own (redrawn-mythicals.test.ts).
  it.each(COLLARED.filter(([skin]) => !isRedrawn(skin)))(
    "%s: under the arms and the back from behind, over them elsewhere",
    (skin, id) => {
      const worn = (dir: (typeof VIEWS)[number], part: "body" | "scarf") =>
        creatureSvgRenderer(id, dir, "normal", { skin, stage: 1 })(
          part,
        ).includes("data-neck-ring");
      for (const dir of VIEWS)
        expect(worn(dir, "body") || worn(dir, "scarf"), "today").toBe(false);
      useRedesign(id, POLISHED[id]!);
      for (const dir of VIEWS) {
        expect(worn(dir, "body"), dir).toBe(dir === "up");
        expect(worn(dir, "scarf"), dir).toBe(dir !== "up");
      }
    },
  );

  it.each(IDS)("%s: its ends climb to the head, clear of a point", (id) => {
    for (const dir of VIEWS) {
      const ring = neckRing(id, dir);
      const [, low] = ring.at(ring.clasp, 0.5);
      for (const end of [0, 1]) {
        const [x, top] = ring.at(end, 0),
          [bx, bottom] = ring.at(end, 1);
        expect(low - (top + bottom) / 2, `${dir} ${end}`).toBeGreaterThan(4);
        expect(Math.hypot(bx - x, bottom - top), dir).toBeGreaterThan(4);
      }
    }
  });

  it.each(IDS)("%s: Sun Dynasty's bead collar ends on its chest", (id) => {
    useRedesign(id, POLISHED[id]!);
    const { body } = creatureLayers(id, "left", "normal", {
      skin: `${id}-sun-dynasty`,
    }).layers;
    // From the nape round the front of the neck: where that edge ends.
    const edge =
      /d="M[\d.]+ [\d.]+Q[\d.]+ [\d.]+ ([\d.]+) [\d.]+L[\d.]+ [\d.]+Q[^L]+Z"[^>]*stroke-width="0.8"/g;
    const front = Math.min(...[...body!.matchAll(edge)].map(([, x]) => +x));
    const [chest] = neckRing(id, "left").at(0, 1);
    expect(front).toBeGreaterThanOrEqual(chest);
  });

  it("Sunbara's Astral Court mantle ends near its back in profile", () => {
    useRedesign("sunbara", POLISHED.sunbara!);
    // The drawing from before its tailored costume.
    previewUntailored("sunbara-astral-court", true);
    const { body } = creatureLayers("sunbara", "left", "normal", {
      skin: "sunbara-astral-court",
    }).layers;
    previewUntailored("sunbara-astral-court", false);
    const [, mantle] = /<path d="([^"]+)" fill="#2a3170"/.exec(body!)!;
    const back = Math.max(
      ...[...mantle.matchAll(/([\d.]+) [\d.]+/g)].map(([, x]) => +x),
    );
    expect(back).toBeLessThan(neckRing("sunbara", "left").at(1, 1)[0] + 14);
  });

  it.each([
    ["glacelle", "tulle frill", /<path d="M([\d.]+)[^>]*stroke="#9fc4e0"/g],
    ["halcyra", "boa", /<circle cx="([\d.]+)"[^>]*stroke="#d8c8e0"/g],
  ] as const)("%s: Starlight Idol's %s ends on its chest", (id, _, piece) => {
    useRedesign(id, POLISHED[id]!);
    const { body } = creatureLayers(id, "left", "normal", {
      skin: `${id}-starlight-idol`,
    }).layers;
    const front = Math.min(...[...body!.matchAll(piece)].map(([, x]) => +x));
    expect(front).toBeGreaterThanOrEqual(neckRing(id, "left").at(0, 1)[0]);
  });

  it("is mirrored in the other profile", () => {
    const [x, y] = neckRing("lumoth", "left").at(0.2, 0.5);
    expect(neckRing("lumoth", "right").at(0.2, 0.5)).toEqual([200 - x, y]);
  });
});
