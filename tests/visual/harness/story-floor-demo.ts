/**
 * Local capture fixture: a stage of the finale as the server builds it, run
 * in the page with no accounts or rewards. The client sees its snapshots as
 * it would a real room's. `step` runs the room on, with the hands given;
 * `play` runs it live, frame by frame. After `playAs`, what the client sends
 * is what the room gets, as in a match, so its own prediction and aim are
 * right too: the clips' way.
 */
import {
  RULES,
  blankInput,
  packSnapshot,
  type CharacterId,
  type Input,
} from "../../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../../packages/shared/src/story/catalog";
import {
  FINALE_CHAPTER,
  FINALE_T3,
  FINALE_T4,
  FINALE_T5,
} from "../../../packages/shared/src/story/drafts/finale";
import type { StoryChapter } from "../../../packages/shared/src/story/types";
import { storyRoomPlan } from "../../../packages/shared/src/story/room-plan";
import {
  createStoryRoom,
  seatStory,
} from "../../../apps/server/src/story/story-room";
import { audio } from "../../../apps/client/src/battle/scene-deps";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { FINALE_BUMP } from "../../../apps/client/src/story/comic/chapters/finale-bump";
import { FINALE_REVEAL } from "../../../apps/client/src/story/comic/chapters/finale-reveal";
import type { Comic } from "../../../apps/client/src/story/comic/comic-types";
import { prepareComic } from "../../../apps/client/src/story/comic/comic-screen";
import { savesWin } from "./story-saved";
import { octaveDancer } from "../../helpers/octave-dancer";
import { lastNote } from "../../../apps/client/src/story/finale/last-note";

/** Where each Keeper of the Octave stands and when it speaks, for its spec. */
export { barkAt } from "../../../apps/client/src/story/octave/keeper-barks";
export { KEEPER_ROWS } from "../../../apps/client/src/story/octave/keeper-table";

/** The game reads a stage by its id: here the draft chapter is one it knows. */
(STORY_CHAPTERS as StoryChapter[]).push(FINALE_CHAPTER);

/** What the player does in a tick; "dance": what the Octave asks. */
type Hands = Partial<Input> | "dance";

/** The finale's stages a scene is played in. */
const STAGES = { shy: FINALE_T3, octave: FINALE_T4, tussle: FINALE_T5 };

/** Panel 17's page made ready behind First Tussle, as its stage will. */
export const prepareLastPage = (champion: CharacterId) =>
  lastNote.preparePage(FINALE_BUMP, { champion, skin: null }, audio);

/** The finale's comics being built, not yet on a trail (comics.ts). */
/** The Roots with nobody in it, in its three shots and as its light dims. */
const HALL: Comic = {
  ...FINALE_REVEAL,
  pages: (
    [
      ["root-west", 1],
      ["root-cavern", 1],
      ["root-east", 1],
      ["root-cavern", 0.35],
    ] as const
  ).map(([backdrop, from], i) => ({
    id: `hall-${i}`,
    panels: [{ backdrop, width: 1, ms: 300, lamp: { from }, actors: [] }],
  })),
};
const DRAFTS = {
  hall: HALL,
  reveal: FINALE_REVEAL,
  bump: FINALE_BUMP,
};
export async function showDraft(
  id: keyof typeof DRAFTS,
  champion: CharacterId = "voltkit",
) {
  const page = await prepareComic(DRAFTS[id], { champion, skin: null });
  void page.show();
}

/** That page on its own, as the map opens it again. */
export async function showLastPage(
  champion: CharacterId,
  skin: SkinLook | null = null,
) {
  const page = await prepareComic(FINALE_BUMP, { champion, skin });
  void page.show();
}

export function createFloorDemo(
  serial = 0,
  champion: CharacterId = "voltkit",
  brief = false,
  scene: keyof typeof STAGES = "tussle",
) {
  const stage = STAGES[scene];
  const plan = storyRoomPlan(stage, false, 4242, champion);
  const arena = createStoryRoom("STORY42", plan);
  // The client skips events whose id it has passed (CLAUDE.md).
  arena.serial = serial;
  const me = arena.add("me", "Tester", champion);
  seatStory(
    arena,
    {
      accountId: "demo",
      playerId: me.id,
      chapter: FINALE_CHAPTER,
      stage,
      plan,
    },
    4242,
  );
  arena.start();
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
  const dancer = octaveDancer();
  /** Plays the Octave's note as the screen asks it. */
  const dance = (): Partial<Input> => {
    const told = arena.snapshot().story?.octave;
    return told ? dancer(told, me, arena.players, arena.time) : {};
  };
  const played = (hands: Hands): Partial<Input> => {
    const fawn = arena.players.find((p) => p.body)!;
    return {
      aimX: fawn.x,
      aimY: fawn.y,
      ...(hands === "dance" ? dance() : hands),
    };
  };
  /** The client's own inputs move you. */
  let sends = false;
  const saves = savesWin(arena, FINALE_CHAPTER, (event, payload) =>
    w.__sock?.fire(event, payload),
  );
  const tick = (hands?: Hands) => {
    if (sends) arena.drainInputs();
    else if (hands)
      arena.submit(me, { ...blankInput(), ...played(hands), seq: ++seq });
    arena.tick(1 / RULES.tick);
    saves();
  };
  return {
    arena,
    me,
    begin,
    snapshot: emit,
    /** From here on you play through the client, with these hands on it. */
    playAs(hands: () => Hands) {
      sends = true;
      w.__emit = (event: string, data: unknown) => {
        if (event !== "input") return;
        // The client predicts from the very input it sends.
        const input = Object.assign(data as Input, played(hands()));
        arena.enqueue(me, { ...input });
      };
    },
    step(seconds: number, input?: Hands) {
      for (let t = 0; t < seconds - 1e-6; t += 1 / RULES.tick) tick(input);
      emit();
    },
    /** One tick and its snapshot, every tick's time, until `stop()`. */
    play(input?: () => Hands | undefined) {
      const timer = setInterval(() => {
        tick(input?.());
        emit();
      }, 1000 / RULES.tick);
      return () => clearInterval(timer);
    },
  };
}
