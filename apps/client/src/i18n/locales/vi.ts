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
import server from "../areas/server/vi";
import misc from "../areas/misc/vi";
import plaza from "../areas/plaza/vi";
import chat from "../areas/chat/vi";
import skills from "../areas/skills/vi";
import battle from "../areas/battle/vi";
import shop from "../areas/shop/vi";
import raid from "../areas/raid/vi";
import spire from "../areas/spire/vi";
import story from "../areas/story/vi";
import party from "../areas/party/vi";
import storymap from "../areas/storymap/vi";
import storyintro from "../areas/storyintro/vi";
import storynotes from "../areas/storynotes/vi";
import training from "../areas/training/vi";
import weekly from "../areas/weekly/vi";
import titles from "../areas/titles/vi";
import rankings from "../areas/rankings/vi";
import storyquips from "../areas/storyquips/vi";
import storystickers from "../areas/storystickers/vi";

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
