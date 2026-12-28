/**
 * A story wave or elite stage as its battle HUD reads it. The stage runs in
 * a Spire room (packages/shared/src/story/spire-floor.ts), so its snapshot
 * says "floor 1"; what it plays is the stage's own row: how many Echoes
 * each wave has, and the move its captain borrows. Undefined in a climb,
 * where spire-battle.ts reads the Spire's floors.
 */
import { CHARACTERS, type CharacterId, type Snapshot } from "@arena/shared";
import type { SpireEliteMechanic } from "../../../../packages/shared/src/spire";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import {
  STORY_YOU,
  type StoryFoe,
  type StoryStage,
} from "../../../../packages/shared/src/story/types";
import { t } from "../i18n";
import { stageLabel } from "./stage-label";

export interface StoryFloor {
  stage: StoryStage;
  /** How many Echoes each wave has, in order (an elite stage: none). */
  waves: readonly number[];
  /** An elite stage's captain, and the move it borrows. */
  captain?: StoryFoe & { borrows: SpireEliteMechanic };
}

const isCaptain = (foe: StoryFoe): foe is NonNullable<StoryFloor["captain"]> =>
  !!foe.borrows;

function waveSizes(foes: readonly StoryFoe[]) {
  const sizes: number[] = [];
  for (const { wave = 0 } of foes) sizes[wave] = (sizes[wave] ?? 0) + 1;
  return sizes;
}

/** Worked out once a stage: the HUD asks with every snapshot. */
const floors = new WeakMap<StoryStage, StoryFloor>();

export function storyFloor(state: Snapshot): StoryFloor | undefined {
  if (!state.story || !state.raid?.spire) return undefined;
  const stage = storyStage(state.story.stageId)?.stage;
  if (!stage) return undefined;
  let floor = floors.get(stage);
  if (!floor) {
    const captain = stage.foes.find(isCaptain);
    floor = { stage, waves: captain ? [] : waveSizes(stage.foes), captain };
    floors.set(stage, floor);
  }
  return floor;
}

/** What to do on it: look after whoever the stage is lost with, or beat them all. */
export function storyFloorAim({ stage }: StoryFloor) {
  const escort = stage.rules?.find((rule) => rule.kind === "escort");
  return escort ? t(`story.hud.escort.${escort.body}`) : t("story.hud.beat");
}

/** "Echo Captain Wombolder", by the stage's row (`you`: the player's champion, for a copy of them). */
export function storyCaptainName(
  { captain }: StoryFloor,
  you: CharacterId | undefined,
) {
  const id = captain?.champion === STORY_YOU ? you : captain?.champion;
  return id && t("spire.eliteName", { fighter: CHARACTERS[id].name });
}

/**
 * The HUD's line: "Wave 2/3 · 2 Echoes", "2 Echoes left" where there is one
 * wave, and an elite stage's name beside its captain's.
 */
export function storyFloorLine(floor: StoryFloor, state: Snapshot) {
  const s = state.raid!.spire!;
  if (floor.captain)
    return stageLabel(state.story!.stageId, state.story!.encore);
  // Before the first wave comes, the Echoes it will bring.
  const n = s.wave ? s.echoesLeft : (floor.waves[0] ?? 0);
  const many = n === 1 ? "one" : "other";
  if (floor.waves.length < 2) return t(`story.hud.echoes.${many}`, { n });
  return t(`story.hud.wave.${many}`, {
    wave: Math.max(1, s.wave),
    waves: floor.waves.length,
    n,
  });
}
