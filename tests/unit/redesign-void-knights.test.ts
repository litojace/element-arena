import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { isRedrawn } from "./redrawn-mythicals";

const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

const KNIGHTS = CHAMPION_SKINS.filter((skin) => SKIN_ART[skin.id]?.mythic);
/** A part of a champion in a skin, on its new drawing. */
const drawn = (
  id: CharacterId,
  skin: string,
  dir: "down" | "left" | "up",
  stage: number,
) => creatureSvgRenderer(id, dir, "normal", { skin, stage });

describe("a redesigned champion as a Void Knight", () => {
  it.each(KNIGHTS.map((s) => [s.id, s.champion] as const))(
    "%s: its pattern stays off the light round its body",
    (skin, id) => {
      useRedesign(id, POLISHED[id]!);
      for (const dir of ["down", "left", "up"] as const) {
        const part = drawn(id, skin, dir, 1);
        for (const name of ["tail", "flame", "body", "head", "armR"] as const)
          for (const [mask] of part(name).matchAll(/<mask\b.*?<\/mask>/gs))
            expect(mask, `${dir} ${name}`).not.toMatch(
              /fill="url\(#[^"]*-(lamp|charge|sun)\)"/,
            );
      }
    },
  );

  it("Halcyra's own brow gem gives way to the crown", () => {
    useRedesign("halcyra", POLISHED.halcyra!);
    // From the side it stands on the brow's edge, drawn round its own middle.
    const gems = { down: /<path d="M100 59L/, left: /<path d="M0\.6 -8\.6L/ };
    for (const dir of ["down", "left"] as const) {
      const gem = gems[dir];
      expect(creatureSvgRenderer("halcyra", dir)("flame")).toMatch(gem);
      const crowned = drawn("halcyra", "halcyra-starfletch", dir, 1)("flame");
      expect(crowned).not.toMatch(gem);
      // The lens gives way too: her own is cut away, and Nightfeather's Star
      // Scope is over the same eye.
      const [own, worn] = crowned.split("skin-tailored");
      expect(own).toContain("flame-keep");
      expect(worn).toContain(`translate(${dir === "left" ? 79 : 121} 93)`);
    }
  });

  // On one drawn anew, tests/visual/face-clear.spec.ts looks at the pixels.
  it.each(
    KNIGHTS.filter((s) => !isRedrawn(s.id)).map(
      (s) => [s.id, s.champion] as const,
    ),
  )("%s: no shoulder spike stands in front of its muzzle", (skin, id) => {
    useRedesign(id, POLISHED[id]!);
    const awake = drawn(id, skin, "left", 2)("scarf");
    // The pauldrons, without the collar between them.
    const pads = [
      ...awake.matchAll(/class="skin-awakening">(?!<g)(.*?)<\/g>/gs),
    ]
      .map(([, art]) => art)
      .join("");
    const front = [...pads.matchAll(/-?[\d.]+ -?[\d.]+/g)]
      .map(([pair]) => pair.split(" ").map(Number))
      .filter(([x]) => x < 80);
    expect(front.length).toBeGreaterThan(0);
    const top = Math.min(...front.map(([, y]) => y)),
      jewel = Number(/<circle cx="[^"]*" cy="([^"]*)" r="2"/.exec(pads)?.[1]);
    // The jewel is 5 under the neck line; the plate rises 11 over that, and
    // the spikes no higher.
    expect(jewel - top).toBeLessThan(17);
  });
});
