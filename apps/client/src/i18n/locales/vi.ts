/**
 * Every Vietnamese line, one file of the game's scripts that loads only for a
 * player who picked Vietnamese (index.ts): the startup script carries English
 * alone (scripts/verify-pwa.mjs, its size budget).
 */
import type { Messages } from "../lines";
import settings from "../areas/settings/vi";
import hub from "../areas/hub/vi";
import match from "../areas/match/vi";
import results from "../areas/results/vi";
import players from "../areas/players/vi";
import progress from "../areas/progress/vi";
import quips from "../areas/quips/vi";
import fighters from "../areas/fighters/vi";
import welcome from "../areas/welcome/vi";
import front from "../areas/front/vi";
import lobby from "../areas/lobby/vi";
import skills from "../areas/skills/vi";
import battle from "../areas/battle/vi";

const lines: Messages = {
  ...settings,
  ...hub,
  ...match,
  ...results,
  ...players,
  ...progress,
  ...quips,
  ...fighters,
  ...welcome,
  ...front,
  ...lobby,
  ...skills,
  ...battle,
};
export default lines;
