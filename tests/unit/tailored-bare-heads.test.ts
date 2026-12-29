import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import type { RedesignView } from "../../apps/client/src/champion-redesign/registry";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";
import { takenOffBy } from "../../apps/client/src/skins/tailored/older-look";

// What a champion wears on its head (Lumoth's fluff, Astrabun's crescent) comes
// off to make room for a hat or a hood. Eleven costumes took it off and put
// nothing there: a bald head, or a brow lit by a mark that was gone (28 Dec).
const VIEWS: readonly RedesignView[] = ["down", "left"];

/** Nothing on those layers, and right so (or not decided yet). */
const KNOWN: Readonly<Record<string, string>> = {
  "duskveil-hero-squad": "Duskveil has no crest: its hood is its head",
  "duskveil-neon-campus": "Duskveil has no crest: its hood is its head",
  "duskveil-rainy-day": "Duskveil has no crest: its hood is its head",
  "astrabun-hon-viet": "a jewel on the brow, from the older drawing",
  "halcyra-wa-no-kokoro": "left without its gem and lens on purpose",
  "halcyra-hua-yun": "left without its gem and lens on purpose",
  "tidefin-rainy-day": "its shell band is off: not decided yet",
};

/** The views where a costume takes the crest off, and what it lays on the head. */
const crestless = (skin: string) => {
  const costume = tailoredFor(skin);
  if (!costume) return [];
  const gone = takenOffBy(skin, [
    ...(SKIN_ART[skin]?.replaces ?? []),
    ...(SKIN_ART[skin]?.replacesRedesigned ?? []),
  ]).includes("flame");
  return VIEWS.flatMap((dir) => {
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
    const bare = CHAMPION_SKINS.map(({ id }) => id).filter((id) =>
      crestless(id).some(({ wears }) => !wears),
    );
    expect(bare.sort()).toEqual(Object.keys(KNOWN).sort());
  });
  // What these wear leaves the brow bare, and the crest's light falls on it.
  it.each(["astrabun-arirang", "auralynx-moonlit-tea", "auralynx-neon-campus"])(
    "keeps the mark that lights the brow: %s",
    (skin) => {
      expect(crestless(skin)).toEqual([]);
    },
  );
});
