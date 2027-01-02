/**
 * Every Simplified Chinese line, one file of the game's scripts that loads only for a
 * player who picked Simplified Chinese (index.ts): the startup script carries English
 * alone (scripts/verify-pwa.mjs, its size budget).
 */
import type { Messages } from "../lines";
import settings from "../areas/settings/zh-Hans";
import hub from "../areas/hub/zh-Hans";
import match from "../areas/match/zh-Hans";
import results from "../areas/results/zh-Hans";
import players from "../areas/players/zh-Hans";
import progress from "../areas/progress/zh-Hans";
import quips from "../areas/quips/zh-Hans";
import fighters from "../areas/fighters/zh-Hans";
import welcome from "../areas/welcome/zh-Hans";
import front from "../areas/front/zh-Hans";
import lobby from "../areas/lobby/zh-Hans";
import server from "../areas/server/zh-Hans";
import misc from "../areas/misc/zh-Hans";
import plaza from "../areas/plaza/zh-Hans";
import chat from "../areas/chat/zh-Hans";
import skills from "../areas/skills/zh-Hans";
import battle from "../areas/battle/zh-Hans";
import shop from "../areas/shop/zh-Hans";
import raid from "../areas/raid/zh-Hans";
import spire from "../areas/spire/zh-Hans";
import story from "../areas/story/zh-Hans";
import party from "../areas/party/zh-Hans";
import storymap from "../areas/storymap/zh-Hans";
import storyintro from "../areas/storyintro/zh-Hans";
import storynotes from "../areas/storynotes/zh-Hans";
import training from "../areas/training/zh-Hans";
import weekly from "../areas/weekly/zh-Hans";
import titles from "../areas/titles/zh-Hans";
import rankings from "../areas/rankings/zh-Hans";
import storyquips from "../areas/storyquips/zh-Hans";
import storystickers from "../areas/storystickers/zh-Hans";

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
