import { describe, expect, it } from "vitest";
import {
  EFFECT_BOXES,
  MOTIF_BOXES,
} from "../../apps/client/src/skins/effect-boxes";
import {
  measureBox,
  measureOwnBox,
  ownScenes,
  wornEffects,
} from "../../scripts/effect-spread/measure";
import { measureMotif, motifSkins } from "../../scripts/effect-spread/motif";

// The Shop's camera frames what this table says an effect takes
// (skins/scene-box.ts), so the table must match the drawings.
const SLOTS = ["entrance", "victory"] as const,
  worn = SLOTS.flatMap((slot) =>
    wornEffects(slot).map((id) => [slot, id] as const),
  ),
  own = SLOTS.flatMap((slot) =>
    [...ownScenes(slot).keys()].map((id) => [slot, id] as const),
  );

describe("effect boxes", () => {
  // Behind the drawing? npx tsx scripts/effect-spread/write.ts boxes
  it.each(worn)(
    "%s %s takes the room its table says",
    (slot, id) => expect(measureBox(slot, id)).toEqual(EFFECT_BOXES[id]),
    30_000,
  );
  it.each(own)(
    "%s %s takes the room its table says",
    (slot, id) => expect(measureOwnBox(slot, id)).toEqual(EFFECT_BOXES[id]),
    60_000,
  );
  it("holds the motif of every skin that summons one", () => {
    expect(motifSkins.length).toBeGreaterThan(0);
    expect(
      Object.fromEntries(
        motifSkins.map(({ id, champion }) => [id, measureMotif(id, champion)]),
      ),
    ).toEqual(MOTIF_BOXES);
  });
  it("lists every effect a fighter can wear or a skin brings, and no other", () => {
    const ids: string[] = [...worn, ...own].map(([, id]) => id);
    expect(Object.keys(EFFECT_BOXES).sort()).toEqual(ids.sort());
  });
});
