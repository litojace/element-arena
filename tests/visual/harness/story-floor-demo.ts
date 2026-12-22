/**
 * Local capture fixture: a story stage's floor game as the server builds it
 * (apps/server/src/story/floor/), run in the page with no accounts or
 * rewards: First Tussle. The client sees its snapshots as it would a real
 * room's. `step` runs the room on; `play` runs it live, frame by frame.
 */
import {
  RULES,
  blankInput,
  packSnapshot,
  type CharacterId,
  type Input,
} from "../../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../../packages/shared/src/story/catalog";
import { FINALE_T5 } from "../../../packages/shared/src/story/drafts/finale";
import { storyRoomPlan } from "../../../packages/shared/src/story/room-plan";
import {
  createStoryRoom,
  seatStory,
} from "../../../apps/server/src/story/story-room";
import type { FloorGameMaker } from "../../../apps/server/src/story/floor/floor-game";
import { FLOOR_GAMES } from "../../../apps/server/src/story/floor/floor-games";
import { ShyStart } from "../../../apps/server/src/story/shy/shy-start";
import {
  FAWNFARE_ID,
  FAWNFARE_NAME,
} from "../../../packages/shared/src/story/first-tussle";
import { audio } from "../../../apps/client/src/battle/scene-deps";
import { FINALE_BUMP } from "../../../apps/client/src/story/comic/chapters/finale-bump";
import { prepareComic } from "../../../apps/client/src/story/comic/comic-screen";
import { lastNote } from "../../../apps/client/src/story/finale/last-note";
import type { FloorRoom } from "../../../apps/server/src/story/floor/floor-room";

/** The first seconds of "Shh" on their own: no Echoes come after them. */
export const shyDemo: FloorGameMaker = ({ arena, player, seat }) => {
  const shy = new ShyStart(
    seat(FAWNFARE_ID, FAWNFARE_NAME, "fawnfare"),
    player,
    arena.time,
  );
  return {
    step: (dt) => shy.step(dt, arena.time),
    snapshot: () => shy.snapshot(),
  };
};

/** Panel 17's page made ready behind First Tussle, as its stage will. */
export const prepareLastPage = (champion: CharacterId) =>
  lastNote.preparePage(FINALE_BUMP, { champion, skin: null }, audio);

/** That page on its own, as the map opens it again. */
export async function showLastPage(champion: CharacterId) {
  const page = await prepareComic(FINALE_BUMP, { champion, skin: null });
  void page.show();
}

export function createFloorDemo(
  serial = 0,
  champion: CharacterId = "voltkit",
  brief = false,
  game: FloorGameMaker = FLOOR_GAMES["first-tussle"],
) {
  const stage = FINALE_T5;
  const plan = storyRoomPlan(stage, false, 4242);
  const arena = createStoryRoom("STORY42", plan) as FloorRoom;
  // The client skips events whose id it has passed (CLAUDE.md).
  arena.serial = serial;
  const me = arena.add("me", "Tester", champion);
  seatStory(
    arena,
    {
      accountId: "demo",
      playerId: me.id,
      chapter: STORY_CHAPTERS[0],
      stage,
      plan,
    },
    4242,
  );
  // A scene that has no stage of its own yet is played in this one's room.
  const own = FLOOR_GAMES["first-tussle"];
  FLOOR_GAMES["first-tussle"] = game;
  arena.start();
  FLOOR_GAMES["first-tussle"] = own;
  const begin = () => {
    arena.acknowledgeInstructions(me.id);
    for (let i = 0; i < 600 && arena.phase !== "playing"; i++)
      arena.tick(1 / RULES.tick);
  };
  if (!brief) begin();
  const w = window as any;
  const emit = () => {
    w.__snap = packSnapshot(arena.snapshot());
    w.__push?.();
  };
  let seq = 0;
  const tick = (input?: Partial<Input>) => {
    if (input) {
      const fawn = arena.players.find((p) => p.body)!;
      arena.submit(me, {
        ...blankInput(),
        aimX: fawn.x,
        aimY: fawn.y,
        ...input,
        seq: ++seq,
      });
    }
    arena.tick(1 / RULES.tick);
  };
  return {
    arena,
    me,
    begin,
    snapshot: emit,
    step(seconds: number, input?: Partial<Input>) {
      for (let t = 0; t < seconds - 1e-6; t += 1 / RULES.tick) tick(input);
      emit();
    },
    /** One tick and its snapshot, every tick's time, until `stop()`. */
    play(input?: () => Partial<Input> | undefined) {
      const timer = setInterval(() => {
        tick(input?.());
        emit();
      }, 1000 / RULES.tick);
      return () => clearInterval(timer);
    },
  };
}
