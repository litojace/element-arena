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
import server from "../areas/server/es";
import misc from "../areas/misc/es";
import plaza from "../areas/plaza/es";
import chat from "../areas/chat/es";
import skills from "../areas/skills/es";
import battle from "../areas/battle/es";
import shop from "../areas/shop/es";
import raid from "../areas/raid/es";
import spire from "../areas/spire/es";
import story from "../areas/story/es";
import party from "../areas/party/es";
import storymap from "../areas/storymap/es";
import storyintro from "../areas/storyintro/es";
import storynotes from "../areas/storynotes/es";
import training from "../areas/training/es";
import weekly from "../areas/weekly/es";
import titles from "../areas/titles/es";
import rankings from "../areas/rankings/es";
import storyquips from "../areas/storyquips/es";
import storystickers from "../areas/storystickers/es";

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
  ...server,
  ...misc,
  ...plaza,
  ...chat,
  ...skills,
  ...battle,
  ...shop,
  ...raid,
  ...spire,
  ...story,
  ...party,
  ...storymap,
  ...storyintro,
  ...storynotes,
  ...training,
  ...weekly,
  ...titles,
  ...rankings,
  ...storyquips,
  ...storystickers,
};
export default lines;
