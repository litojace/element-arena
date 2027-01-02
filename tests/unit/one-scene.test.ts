import { describe, expect, it, vi } from "vitest";
import { playedScenes } from "../../apps/client/src/lobby/fighter-move";
import {
  cheerWearer,
  drawWornBehind,
  drawWornFront,
  greetWearer,
  wearerSeen,
  type Wearer,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { fighterBox } from "../../apps/client/src/animation/fighter-box";
import { EFFECT_BOXES } from "../../apps/client/src/skins/effect-boxes";
import { sceneBox } from "../../apps/client/src/skins/scene-box";
import { skinEntrance } from "../../apps/client/src/skins/legend-entrances";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { playedPieces } from "../../apps/client/src/skins/still-skin-piece";
import { STORY_ENTRANCE } from "../../packages/shared/src/journey";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { STAGE_RINGS } from "../../apps/client/src/stage-light";
import { recorder } from "./fx-recorder";

vi.mock("phaser", () => ({ default: {} }));

/**
 * One big scene at a time (skins/own-scene.ts): until 25 Dec 2026 a skin's
 * own entrance or victory and the one its wearer had picked played over each
 * other, and Goldmend's jar covered a flower somebody had bought.
 */
const WORN = {
  entrance: "garden-entrance",
  victory: "season-ember-victory",
} as const;
const SLOTS = ["entrance", "victory"] as const;
const voltkit = CHAMPION_SKINS.filter((s) => s.champion === "voltkit");
/** What a Legendary skin's landing leaves at the feet beside a worn entrance. */
const lands = (slot: (typeof SLOTS)[number], skin: string) =>
  slot === "entrance" && !!skinEntrance(skin);
/** A skin and a slot it has a scene of its own for. */
const PAIRS = SLOTS.flatMap((slot) =>
  voltkit.filter((s) => ownScene(slot, s.id)).map((s) => [slot, s.id] as const),
);

/** What a skin draws `t` ms after its fighter arrives or wins. */
function drawnAt(skin: string, t: number, start: Partial<FxContext>) {
  const wearer = {};
  let calls: string[] = [];
  for (let at = 0; at <= t; at += 50) {
    const r = recorder();
    drawSkinFx(
      {
        ...{ g: r.g, under: r.g, wearer, emit: () => {}, chance: () => false },
        ...{ x: 200, y: 174, headX: 200, headY: 120, sc: 1, angle: 0 },
        ...{ now: 10_000 + at, dt: 0.05, ambient: false },
        ...{ moving: false, dashing: false, hurt: false, defeated: false },
        ...{ greeting: false, celebrating: false, knockedOut: false },
        ...{ ultimate: false },
        ...(at ? {} : start),
      } as unknown as FxContext,
      SKIN_ART[skin],
      3,
    );
    calls = r.calls;
  }
  return calls;
}

describe("one big scene at a time", () => {
  it("covers both Mythicals and all nine Legendary collections", () => {
    expect(PAIRS.filter(([slot]) => slot === "entrance")).toHaveLength(11);
    expect(PAIRS.filter(([slot]) => slot === "victory")).toHaveLength(11);
  });

  it.each(PAIRS)("%s: %s keeps to its small signs", (slot, skin) => {
    const start = slot === "entrance" ? "greeting" : "celebrating";
    const rest = drawnAt(skin, 600, {}).length,
      own = drawnAt(skin, 600, { [start]: true }).length,
      beside = drawnAt(skin, 600, { [start]: true, sceneOut: "worn" }).length;
    expect(rest).toBeGreaterThan(0);
    // Nova Vanguard's motif, one of its small signs, comes out with any win.
    if (skin === "voltkit-nova-vanguard") expect(beside).toBeLessThan(own / 2);
    else if (lands(slot, skin)) {
      // Its landing plays at the feet, as it did before it had a scene.
      const scene = ownScene(slot, skin)!,
        alone = recorder();
      scene.draw(alone.g as never, alone.g as never, 0.6, 0.42, true);
      expect(beside).toBeGreaterThan(rest);
      expect(beside).toBeLessThan(rest + alone.calls.length);
    } else expect(beside).toBe(rest);
    expect(own).not.toBe(rest);
  });

  it.each(PAIRS)(
    "%s: %s leaves the still moment to what is worn",
    (slot, skin) => {
      const worn = WORN[slot];
      const beside = playedPieces(slot, skin, worn);
      expect(beside.slice(-1)).toEqual(playedPieces(slot, null, worn));
      expect(beside).toHaveLength(lands(slot, skin) ? 2 : 1);
      expect(playedPieces(slot, skin)).toHaveLength(1);
    },
  );

  it.each(PAIRS)(
    "%s: %s asks for no room beside what is worn",
    (slot, skin) => {
      const worn = WORN[slot],
        look = { [slot]: worn },
        body = fighterBox("voltkit", { skin, stage: 1 }, slot, worn),
        box = sceneBox(slot, "voltkit", look, { skin, stage: 1 })!;
      // The worn one's and the fighter's (who stands on the stage's rings):
      // not its own scene's beside them.
      for (const side of ["left", "right", "up"] as const)
        expect(box[side]).toBe(
          Math.max(
            body[side],
            EFFECT_BOXES[worn][side],
            side === "up" ? 0 : STAGE_RINGS[side],
          ),
        );
      expect(playedScenes(slot, worn, skin).map(({ id }) => id)).toEqual([
        worn,
      ]);
    },
  );

  // Bought, earned in raids, in the story or in a season: all count the same.
  it.each([
    ["entrance", "voltkit-goldmend", "garden-entrance"],
    ["entrance", "voltkit-stormcrown", STORY_ENTRANCE.id],
    ["victory", "voltkit-sky-pirates", "winter-victory"],
    ["victory", "voltkit-goldmend", "rockslide-flex"],
    ["victory", "voltkit-hon-viet", "season-ember-victory"],
  ] as const)("%s: %s makes way for %s", (slot, skin, worn) => {
    expect(ownScene(slot, skin)).toBeDefined();
    expect(ownScene(slot, skin, worn)).toBeUndefined();
    expect(playedPieces(slot, skin, worn)).toHaveLength(1);
    expect(playedScenes(slot, worn, skin).map(({ id }) => id)).toEqual([worn]);
  });

  it("decides each slot for itself", () => {
    const skin = "voltkit-goldmend";
    expect(playedScenes("victory", undefined, skin)).toHaveLength(1);
    const box = (look: object) =>
      sceneBox("victory", "voltkit", look, { skin, stage: 1 });
    expect(box({ entrance: WORN.entrance })).toEqual(box({}));
  });

  it("keeps a Legendary's landing at its feet beside an entrance", () => {
    const skin = "voltkit-hua-yun";
    expect(playedPieces("entrance", skin, WORN.entrance)).toHaveLength(2);
    expect(
      drawnAt(skin, 200, { greeting: true, sceneOut: "worn" }),
    ).not.toEqual(drawnAt(skin, 200, {}));
  });
});

describe("one big scene at a time on the Plaza", () => {
  /** The least of the wearer that shows while it arrives: 0 in its jar. */
  const least = (entrance: string | undefined, full: boolean) => {
    const b: Wearer = {
      ...{ x: 500, y: 600, z: 0, character: "voltkit", entrance },
      skin: { skin: "voltkit-goldmend", stage: 1 },
    };
    greetWearer(b);
    return Math.min(
      ...Array.from({ length: 100 }, (_, i) => {
        drawWornBehind(recorder().ctx, b, { now: 1000 + i * 16, full });
        return wearerSeen(b);
      }),
    );
  };
  it("plays the entrance worn, and no jar over it", () => {
    expect(least(WORN.entrance, true)).toBe(1);
    expect(least(undefined, true)).toBe(0);
  });
  it("plays neither in a crowd", () => {
    expect(least(WORN.entrance, false)).toBe(1);
    expect(least(undefined, false)).toBe(1);
  });
  it("never starts the worn victory over the skin's own already under way", () => {
    // No stray puffs: only what is always drawn is counted.
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const calls = (victory: string | undefined) => {
      const b: Wearer = {
        ...{ x: 500, y: 600, z: 0, character: "voltkit", victory },
        skin: { skin: "voltkit-stormcrown", stage: 1 },
      };
      cheerWearer(b, 1000);
      let last: string[] = [];
      for (let t = 0; t <= 900; t += 16) {
        const r = recorder();
        // Far off as it wins, then near.
        drawWornBehind(r.ctx, b, { now: 1000 + t, full: t > 300 });
        last = r.calls;
      }
      return last.length;
    };
    expect(calls(WORN.victory)).toBe(calls(undefined));
    vi.restoreAllMocks();
  });
});
