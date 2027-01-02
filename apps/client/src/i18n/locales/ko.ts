/**
 * Every Korean line, one file of the game's scripts that loads only for a
 * player who picked Korean (index.ts): the startup script carries English
 * alone (scripts/verify-pwa.mjs, its size budget).
 */
import type { Messages } from "../lines";
import settings from "../areas/settings/ko";
import hub from "../areas/hub/ko";
import match from "../areas/match/ko";
import results from "../areas/results/ko";
import players from "../areas/players/ko";
import progress from "../areas/progress/ko";
import quips from "../areas/quips/ko";
import fighters from "../areas/fighters/ko";
import welcome from "../areas/welcome/ko";
import front from "../areas/front/ko";
import lobby from "../areas/lobby/ko";
import server from "../areas/server/ko";
import misc from "../areas/misc/ko";
import plaza from "../areas/plaza/ko";
import chat from "../areas/chat/ko";
import skills from "../areas/skills/ko";
import battle from "../areas/battle/ko";
import shop from "../areas/shop/ko";
import raid from "../areas/raid/ko";
import spire from "../areas/spire/ko";
import story from "../areas/story/ko";
import party from "../areas/party/ko";
import storymap from "../areas/storymap/ko";
import storyintro from "../areas/storyintro/ko";
import storynotes from "../areas/storynotes/ko";
import training from "../areas/training/ko";
import weekly from "../areas/weekly/ko";
import titles from "../areas/titles/ko";
import rankings from "../areas/rankings/ko";
import storyquips from "../areas/storyquips/ko";
import storystickers from "../areas/storystickers/ko";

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
