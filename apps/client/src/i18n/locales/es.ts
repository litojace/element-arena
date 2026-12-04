/**
 * Every Spanish line, one file of the game's scripts that loads only for a
 * player who picked Spanish (index.ts): the startup script carries English
 * alone (scripts/verify-pwa.mjs, its size budget).
 */
import type { Messages } from "../lines";
import settings from "../areas/settings/es";
import hub from "../areas/hub/es";
import match from "../areas/match/es";
import results from "../areas/results/es";
import players from "../areas/players/es";
import progress from "../areas/progress/es";
import quips from "../areas/quips/es";
import fighters from "../areas/fighters/es";
import welcome from "../areas/welcome/es";
import front from "../areas/front/es";
import lobby from "../areas/lobby/es";
import skills from "../areas/skills/es";
import battle from "../areas/battle/es";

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
