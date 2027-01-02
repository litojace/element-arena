/** What once changed from one picture to the next while everybody was looking
 *  (the council, 2 Jan). */
import { describe, expect, it, vi } from "vitest";
import { LAST_DOOR_CLIPS } from "../../scripts/series/episodes/ep3/clips/last-door";
import { IT_SAID_HI } from "../../scripts/series/episodes/ep3/clips/it-said-hi";
import type { RoofThings } from "../../scripts/series/episodes/ep3/props/roof-things";
import { liesFlat } from "../../scripts/series/episodes/ep3/props/metal-things";
import { MORNING_SHOTS } from "../../scripts/series/episodes/ep3/shots/morning";
import { sleeping } from "../../scripts/series/episodes/ep3/shots/asleep-on-tail";

/** (No rig is drawn here: what draws one is only a name.) */
vi.hoisted(() => vi.stubGlobal("Path2D", class {}));
vi.mock("phaser", () => ({ default: {} }));

const FPS = 30;
const ready = { hat: {}, metal: {} } as unknown as RoofThings;
/** Of one of a shot's cast, all the pictures of it. */
function pictures(clips: typeof LAST_DOOR_CLIPS, shot: number, who: string) {
  const clip = clips.find((it) => it.shot.shot === shot)!,
    still = clip.shot.staged(ready);
  return Array.from({ length: Math.round(clip.seconds * FPS) }, (_, i) => {
    const moved = clip.moves(i / FPS, still, ready);
    return (moved.who ?? still.who).find(({ id }) => id === who)!;
  });
}

describe("episode 3: nothing changes all at once", () => {
  it("shot 10: Mossloth comes out of the cab's haze bit by bit", () => {
    const seen = pictures(LAST_DOOR_CLIPS, 10, "mossloth").map((it) =>
        it.rides ? (it.emerges ?? 0) : 1,
      ),
      steps = seen.slice(1).map((k, i) => k - seen[i]);
    expect(seen[0]).toBe(0);
    expect(seen.at(-1)).toBe(1);
    expect(Math.max(...steps)).toBeLessThan(0.3);
    expect(seen.filter((k) => k > 0 && k < 1).length).toBeGreaterThan(5);
  });
  it("shot 45: the chestnut is under the coat before it is in the paw", () => {
    const withNut = pictures(IT_SAID_HI, 45, "pyranda").findIndex((it) =>
      it.arms?.some(({ nut }) => nut),
    );
    const inCoat = pictures(IT_SAID_HI, 45, "pyranda").map((it) =>
      it.without?.includes("armR"),
    );
    expect(withNut).toBeGreaterThan(0);
    expect(inCoat.slice(0, withNut).every(Boolean)).toBe(true);
  });
  it("shots 47 to 51: the box is before the same gap, night and morning", () => {
    for (const { who, box } of [
      sleeping(ready),
      MORNING_SHOTS.find(({ shot }) => shot === 51)!.staged(ready),
    ]) {
      const at = (id: string) => who.find((it) => it.id === id)!.at.x;
      expect(box!.x).toBeGreaterThan(at("voltkit"));
      expect(box!.x).toBeLessThan(at("coilemur"));
    }
  });
});

describe("episode 3: what the tail let go of", () => {
  it("lies on its side, not on one corner", () => {
    // A bucket is narrower at its bottom; the umbrella's hook sticks out.
    expect(liesFlat("bucket")).toBeCloseTo(81, 0);
    expect(liesFlat("umbrella")).toBeCloseTo(-100.8, 0);
  });
});
