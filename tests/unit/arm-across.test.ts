import type { CharacterId } from "@arena/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { sunbaraRedesign } from "../../apps/client/src/champion-redesign/sunbara";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { drawingsFor } from "../../apps/client/src/plaza/plaza-hands-paint";
import type { Arm } from "../../apps/client/src/plaza/plaza-arms";
import { fishPaw, rodPaw } from "../../apps/client/src/plaza/plaza-paw";
import type { PlazaRig } from "../../apps/client/src/plaza/plaza-rig";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { portraitDrawings } from "../../apps/client/src/story/friend-portraits/portrait-figure";

/**
 * An arm that holds a fish at the belly lies across the body, over the fish. A
 * raised arm's shoulder melts into the torso, so this one had no line there and
 * the fish's crystals showed through it, on most champions and in most sleeves.
 * It is whole there instead (RedesignContext.across).
 */
const ALL = { ...POLISHED, sunbara: sunbaraRedesign },
  IDS = Object.keys(ALL) as CharacterId[];
/** Its wide sleeve runs on into its robe, whose cloth it is, either way. */
const INTO_ITS_ROBE: readonly CharacterId[] = ["duskveil"];
const WHOLE = IDS.filter((id) => !INTO_ITS_ROBE.includes(id));
const BOX = "0 0 200 190";
beforeAll(() => IDS.forEach((id) => useRedesign(id, ALL[id]!)));
afterAll(() => IDS.forEach((id) => useRedesign(id, null)));

/** What of a drawing comes out of nothing at the shoulder: a mask over the
 *  arm's root, or a coat that is clear where it begins. */
const melting = (svg: string) => [
  ...(svg.match(/<mask id="[^"]*(?:root|Lift)"/g) ?? []),
  ...(svg.match(
    /<linearGradient id="[^"]*(?:raised|arm[LR]Root)"[^>]*><stop [^>]*stop-opacity="0"/g,
  ) ?? []),
];
const armOf = (id: CharacterId, skin: string | null, across: boolean) =>
  creatureSvgRenderer(
    id,
    "down",
    "normal",
    skin ? { skin } : null,
    false,
    "raised",
    false,
    undefined,
    across,
  )("armL", BOX);

describe("an arm that lies across the body", () => {
  it.each(WHOLE)("is whole at %s's shoulder", (id) => {
    expect(melting(armOf(id, null, true))).toEqual([]);
  });
  it("still grows out of the torso when it reaches out", () => {
    expect(melting(armOf("voltkit", null, false))).not.toEqual([]);
    expect(melting(armOf("voltkit", "voltkit-hon-viet", false))).not.toEqual(
      [],
    );
  });
  it.each(WHOLE)("is whole in every sleeve of %s's", (id) => {
    const open = Object.keys(SKIN_ART).filter(
      (skin) =>
        skin.startsWith(`${id}-`) && melting(armOf(id, skin, true)).length,
    );
    expect(open).toEqual([]);
  });
});

/** The line along an arm of the shared build: from the top of its shoulder round
 *  the paw and back. Its ends, as they are written. */
const shoulderEnds = (svg: string) =>
  [
    ...svg.matchAll(/<path d="M(4 -7)Q[^"]*?(-?[\d.]+ -?[\d.]+)" fill="none"/g),
  ].map(([, from, to]) => [from, to]);

describe("the line round a shoulder on no torso", () => {
  // It left the top of the shoulder open, as under a head (2 Jan 2027).
  it.each(["voltkit", "lumoth", "pangrove", "tidefin"] as const)(
    "goes over the top of %s's",
    (id) => {
      const ends = shoulderEnds(armOf(id, null, true));
      expect(ends).not.toEqual([]);
      for (const [from, to] of ends) expect(to).toBe(from);
    },
  );
});

describe("the friends' portraits", () => {
  // Their paws lie over the body or the cheeks, and both showed through.
  it.each(["sunbara", "lumoth", "pangrove", "glacelle", "coilemur"] as const)(
    "draw %s's shoulders whole",
    (id) => {
      expect(melting(portraitDrawings()[id]!)).toEqual([]);
    },
  );
});

describe("the arms of an angler on the Plaza", () => {
  const rig = { id: "voltkit", view: "down" } as PlazaRig,
    drawn = (arm: Arm) => drawingsFor(rig, null, arm).raised(arm, BOX);
  it("lie whole across the belly with the fish, and reach out with the rod", () => {
    expect(melting(drawn(fishPaw(rig)))).toEqual([]);
    expect(melting(drawn(rodPaw(rig)))).not.toEqual([]);
  });
});
