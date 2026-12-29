import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import type { CharacterId } from "../../packages/shared/src/index";
import { creatureSvg } from "../../apps/client/src/creature-design";
import type { RedesignView } from "../../apps/client/src/champion-redesign/registry";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";
import { takenOffBy } from "../../apps/client/src/skins/tailored/older-look";

// What a champion wears on its head (Lumoth's fluff, Astrabun's crescent) comes
// off to make room for a hat or a hood. Twelve costumes took it off and put
// nothing there: a bald head, or a brow lit by a mark that was gone (28 Dec).
const VIEWS: readonly RedesignView[] = ["down", "left", "up"];

/** Nothing on those layers, and right so (or not decided yet). */
const KNOWN: Readonly<Record<string, string>> = {
  "astrabun-hon-viet": "a jewel on the brow, from the older drawing",
  "halcyra-wa-no-kokoro": "left without its gem and lens on purpose",
  "halcyra-hua-yun": "left without its gem and lens on purpose",
};

/** What the game draws on the crest's layer, without its gradients. */
const crestDrawn = (champion: CharacterId, dir: RedesignView, skin?: string) =>
  /<path|<ellipse|<circle/.test(
    creatureSvg(
      champion,
      dir,
      "flame",
      undefined,
      "normal",
      skin ? { skin, stage: 1 } : null,
    ).replace(/<defs>.*?<\/defs>/gs, ""),
  );

/** The views where a costume takes the crest off, and what it lays on the head. */
const crestless = (skin: string, champion: CharacterId) => {
  const costume = tailoredFor(skin);
  if (!costume) return [];
  const gone = takenOffBy(skin, [
    ...(SKIN_ART[skin]?.replaces ?? []),
    ...(SKIN_ART[skin]?.replacesRedesigned ?? []),
  ]).includes("flame");
  return VIEWS.filter((dir) => crestDrawn(champion, dir)).flatMap((dir) => {
    const { flame, head } = costume.dress({
      dir,
      facing: dir,
      armsDir: dir,
      arms: "rest",
      stage: 1,
      small: false,
    });
    const wears = [flame, head].some((l) => l?.over || l?.under);
    return gone || flame?.keep === "" ? [{ dir, wears }] : [];
  });
};

describe("a tailored costume that takes the crest off", () => {
  it("wears something on the head in its place", () => {
    const bare = CHAMPION_SKINS.filter(({ id, champion }) =>
      crestless(id, champion).some(({ wears }) => !wears),
    ).map(({ id }) => id);
    expect(bare.sort()).toEqual(Object.keys(KNOWN).sort());
  });
  it.each([
    "astrabun-rainy-day",
    "astrabun-neon-campus",
    "astrabun-arirang",
    "auralynx-moonlit-tea",
    "auralynx-neon-campus",
    "lumoth-rainy-day",
    "lumoth-neon-campus",
    "terradon-rainy-day",
    "pangrove-rainy-day",
    "glacelle-neon-campus",
    "voltkit-kite-runner",
    "tidefin-rainy-day",
  ])("%s keeps the crest from every side its champion shows it", (skin) => {
    const { champion } = CHAMPION_SKINS.find(({ id }) => id === skin)!;
    const own = VIEWS.filter((dir) => crestDrawn(champion, dir));
    expect(own).toContain("down");
    for (const dir of own)
      expect(crestDrawn(champion, dir, skin), dir).toBe(true);
  });
});
