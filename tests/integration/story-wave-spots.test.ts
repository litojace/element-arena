// Where a story stage's waves start (wave-spots.ts): "Shh" began a third of
// its waves with two names on each other, behind the wave bar on a small
// phone (LEAD, 27 Dec 2026).
import { expect, it } from "vitest";
import { RULES, blocked } from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { FINALE_T3 } from "../../packages/shared/src/story/chapters/finale";
import type { StoryStage } from "../../packages/shared/src/story/types";
import {
  highestSeen,
  platesMeet,
  underTheButtons,
} from "../../apps/server/src/story/wave-spots";
import type { SpireState } from "../../packages/shared/src/spire";
import { openStage } from "../helpers/story-room";

/** What of the room a wave's start reads. */
interface Waves {
  spire: { seed: number; state: SpireState };
  spawning: Map<number, unknown>;
  queue: unknown[];
  startEchoWave(index: number): void;
}

const WAVE_STAGES = STORY_CHAPTERS.flatMap((c) => c.stages).filter(
  (stage) => stage.kind === "waves",
);
const SEEDS = 40;

/** Every wave of a stage over many seeds: where its Echoes start. */
function starts(stage: StoryStage, playerY: number) {
  const { arena, me } = openStage(stage);
  const room = arena as unknown as Waves;
  Object.assign(me, { x: 862, y: playerY });
  const waves = 1 + Math.max(...stage.foes.map((foe) => foe.wave ?? 0));
  return Array.from({ length: SEEDS * waves }, (_, i) => {
    room.spire.seed = 7717 * (1 + Math.floor(i / waves));
    room.spire.state.spawns = [];
    room.spawning.clear();
    room.startEchoWave(i % waves);
    return {
      wave: `seed ${room.spire.seed}, wave ${1 + (i % waves)}`,
      spots: room.spire.state.spawns.map(({ x, y }) => ({ x, y })),
    };
  });
}

/** Where the player stands: on the way in, and low, as in "Shh". */
const PLAYER_AT = [450, 700];

it.each(
  WAVE_STAGES.flatMap((stage) =>
    PLAYER_AT.map((y) => [stage.id, y, stage] as const),
  ),
)(
  "%s, the player at y %i: no Echo starts behind the bar, in a wall or on another's name",
  (_, playerY, stage) => {
    for (const { wave, spots } of starts(stage, playerY)) {
      expect(spots.length, wave).toBeGreaterThan(0);
      for (const [i, spot] of spots.entries()) {
        expect(spot.y, wave).toBeGreaterThanOrEqual(highestSeen(playerY));
        expect(blocked(spot.x, spot.y, RULES.radius), wave).toBe(false);
        for (const other of spots.slice(0, i))
          expect(
            platesMeet(spot, other),
            `${wave}: ${JSON.stringify(spots)}`,
          ).toBe(false);
      }
    }
  },
);

it("Shh: the first Echo of a wave is clear of the touch buttons, and nearly every second one", () => {
  const player = { x: 862, y: 650 };
  const waves = starts(FINALE_T3, player.y);
  const under = (which: number) =>
    waves.filter(({ spots }) => underTheButtons(spots[which]!, player)).length /
    waves.length;
  expect(under(0)).toBe(0);
  expect(under(1)).toBeLessThan(0.05);
});
