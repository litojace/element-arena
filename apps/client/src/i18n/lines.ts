/**
 * The game's lines in English, its areas and their keys (index.ts has the
 * rest). Its own file, with no top-level await, so tests and tools can
 * read the lines (all.ts) without starting the game's language.
 */
import { fighters } from "./areas/fighters/en";
import { front } from "./areas/front/en";
import { hub } from "./areas/hub/en";
import { lobby } from "./areas/lobby/en";
import { skills } from "./areas/skills/en";
import { battle } from "./areas/battle/en";
import { match } from "./areas/match/en";
import { misc } from "./areas/misc/en";
import { players } from "./areas/players/en";
import { progress } from "./areas/progress/en";
import { quips } from "./areas/quips/en";
import { raid } from "./areas/raid/en";
import { results } from "./areas/results/en";
import { server } from "./areas/server/en";
import { settings } from "./areas/settings/en";
import { shop } from "./areas/shop/en";
import { spire } from "./areas/spire/en";
import { welcome } from "./areas/welcome/en";
import { plaza } from "./areas/plaza/en";
import { chat } from "./areas/chat/en";
import { story } from "./areas/story/en";
import { party } from "./areas/party/en";
import { storymap } from "./areas/storymap/en";
import { storyintro } from "./areas/storyintro/en";
import { storynotes } from "./areas/storynotes/en";
import { storyquips } from "./areas/storyquips/en";
import { storystickers } from "./areas/storystickers/en";
import { titles } from "./areas/titles/en";
import { training } from "./areas/training/en";
import { weekly } from "./areas/weekly/en";
import { rankings } from "./areas/rankings/en";
import type { Lines, Locale } from "./define";

/**
 * Every area of the game with its own lines (areas/<area>/, one folder
 * each, so screens are translated apart), in English. A key lives in one
 * area only (the unit test); its first word names the screen.
 */
const AREAS = [
  settings,
  hub,
  match,
  results,
  players,
  progress,
  quips,
  fighters,
  welcome,
  front,
  lobby,
  server,
  misc,
  plaza,
  chat,
  skills,
  battle,
  shop,
  raid,
  spire,
  story,
  party,
  storymap,
  storyintro,
  storynotes,
  storyquips,
  storystickers,
  training,
  weekly,
  titles,
  rankings,
] as const;

type Area = (typeof AREAS)[number];
type KeysOf<A> = A extends unknown ? keyof A : never;
export type MessageKey = KeysOf<Area> & string;
export type Messages = Lines<Record<MessageKey, string>>;

/** Each language, by its own name, in the picker's order. */
export const LOCALES: readonly { id: Locale; name: string }[] = [
  { id: "en", name: "English" },
  { id: "vi", name: "Tiếng Việt" },
  { id: "es", name: "Español" },
  { id: "zh-Hans", name: "简体中文" },
  { id: "ja", name: "日本語" },
  { id: "ko", name: "한국어" },
];

/** Every English line: the game's own words, in the startup script. */
export const ENGLISH = Object.assign({}, ...AREAS) as Messages;

/** Each area's keys, for the test that no key is in two areas. */
export const AREA_KEYS: readonly (readonly string[])[] = AREAS.map((area) =>
  Object.keys(area),
);
