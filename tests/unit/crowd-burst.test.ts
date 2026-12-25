import { describe, expect, it, vi } from "vitest";
import { crowdBurst } from "../../apps/client/src/skins/crowd-burst";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import type {
  FxContext,
  FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

vi.mock("phaser", () => ({ default: {} }));

/** The motes a winning skin throws, with its scene out for `sceneOut`. */
function burst(skin: string, sceneOut: FxContext["sceneOut"]): FxParticle[] {
  const motes: FxParticle[] = [];
  crowdBurst(
    {
      x: 0,
      headY: 0,
      sc: 1,
      celebrating: true,
      sceneOut,
      emit: (p: FxParticle) => motes.push(p),
    } as unknown as FxContext,
    SKIN_ART[skin],
  );
  return motes;
}
const strongest = (c: number) => Math.max(c >> 16, (c >> 8) & 255, c & 255);

/** Seen from across the Plaza, where a match's motes are single pixels and
 *  black, brown and navy ones looked like dust (25 Dec 2026). */
describe("a win in the Plaza's crowd", () => {
  const skins = CHAMPION_SKINS.filter((s) => ownScene("victory", s.id));
  it("throws large, bright motes that hold for half their life", () => {
    // Nine Legendary collections, Goldmend and Void, for 18 champions.
    expect(skins.length).toBeGreaterThanOrEqual(198);
    for (const { id } of skins) {
      const motes = burst(id, "crowd");
      expect(motes, id).toHaveLength(9);
      for (const p of motes) {
        expect(p.size, id).toBeGreaterThan(8);
        expect(p.hold, id).toBe(0.5);
        expect(strongest(p.color), id).toBeGreaterThanOrEqual(180);
      }
      expect(new Set(motes.map((p) => p.color)).size, id).toBeGreaterThan(1);
    }
  });
  it("throws none where its scene plays, or a bought one does", () => {
    for (const { id } of skins)
      expect([...burst(id, undefined), ...burst(id, "worn")], id).toEqual([]);
  });
});
