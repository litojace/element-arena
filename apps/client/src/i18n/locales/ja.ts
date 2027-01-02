/**
 * Every Japanese line, one file of the game's scripts that loads only for a
 * player who picked Japanese (index.ts): the startup script carries English
 * alone (scripts/verify-pwa.mjs, its size budget).
 */
import type { Messages } from "../lines";
import settings from "../areas/settings/ja";
import hub from "../areas/hub/ja";
import match from "../areas/match/ja";
import results from "../areas/results/ja";
import players from "../areas/players/ja";
import progress from "../areas/progress/ja";
import quips from "../areas/quips/ja";
import fighters from "../areas/fighters/ja";
import welcome from "../areas/welcome/ja";
import front from "../areas/front/ja";
import lobby from "../areas/lobby/ja";
import server from "../areas/server/ja";
import misc from "../areas/misc/ja";
import plaza from "../areas/plaza/ja";
import chat from "../areas/chat/ja";
import skills from "../areas/skills/ja";
import battle from "../areas/battle/ja";
import shop from "../areas/shop/ja";
import raid from "../areas/raid/ja";
import spire from "../areas/spire/ja";
import story from "../areas/story/ja";
import party from "../areas/party/ja";
import storymap from "../areas/storymap/ja";
import storyintro from "../areas/storyintro/ja";
import storynotes from "../areas/storynotes/ja";
import training from "../areas/training/ja";
import weekly from "../areas/weekly/ja";
import titles from "../areas/titles/ja";
import rankings from "../areas/rankings/ja";
import storyquips from "../areas/storyquips/ja";
import storystickers from "../areas/storystickers/ja";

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
