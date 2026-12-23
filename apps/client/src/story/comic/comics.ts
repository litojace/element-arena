/** Every story comic, by id (each chapter's data in chapters/). */
import type { MessageKey } from "../../i18n";
import type { Comic } from "./comic-types";
import { CHAPTER_1_OPENING } from "./chapters/chapter-1-opening";
import { CHAPTER_1_PLAN_A } from "./chapters/chapter-1-plan-a";
import { CHAPTER_1_SPROUT } from "./chapters/chapter-1-sprout";
import { CHAPTER_1_ACORN } from "./chapters/chapter-1-acorn";
import { CHAPTER_1_COACH } from "./chapters/chapter-1-coach";
import { CHAPTER_1_ASK_WHY } from "./chapters/chapter-1-ask-why";
import { CHAPTER_1_GO_AWAY } from "./chapters/chapter-1-go-away";
import { CHAPTER_1_GOOD_WHILE } from "./chapters/chapter-1-good-while";
import { CHAPTER_1_ONE_NIGHT } from "./chapters/chapter-1-one-night";
import { CHAPTER_2_OPENING } from "./chapters/chapter-2-opening";
import { CHAPTER_2_PEARLS } from "./chapters/chapter-2-pearls";
import { CHAPTER_2_WRECK } from "./chapters/chapter-2-wreck";
import {
  CHAPTER_2_ROOF,
  CHAPTER_2_ROOF_CLEAR,
} from "./chapters/chapter-2-roof";
import { CHAPTER_2_RULES, CHAPTER_2_SLIDE } from "./chapters/chapter-2-slide";
import { CHAPTER_2_ICE } from "./chapters/chapter-2-ice";
import { CHAPTER_2_CAME, CHAPTER_2_REEDS } from "./chapters/chapter-2-reeds";
import { CHAPTER_2_STUCK } from "./chapters/chapter-2-stuck";
import { CHAPTER_2_MARSH } from "./chapters/chapter-2-marsh";
import { CHAPTER_2_PRACTICE } from "./chapters/chapter-2-practice";
import { CHAPTER_2_IDOL } from "./chapters/chapter-2-idol";
import { CHAPTER_2_ENDING } from "./chapters/chapter-2-ending";
import { CHAPTER_4_MORNING } from "./chapters/chapter-4-morning";
import { CHAPTER_4_EVENING } from "./chapters/chapter-4-evening";
import { CHAPTER_4_NEST } from "./chapters/chapter-4-nest";
import { CHAPTER_4_OPENING } from "./chapters/chapter-4-opening";
import { CHAPTER_4_BRIDGE } from "./chapters/chapter-4-bridge";
import { CHAPTER_4_DOME } from "./chapters/chapter-4-dome";
import { CHAPTER_4_EDGE } from "./chapters/chapter-4-edge";
import { CHAPTER_4_FIELD } from "./chapters/chapter-4-field";
import { CHAPTER_4_ROOF } from "./chapters/chapter-4-roof";
import { CHAPTER_5_DOJO } from "./chapters/chapter-5-dojo";
import { CHAPTER_5_DOORSTEP } from "./chapters/chapter-5-doorstep";
import { CHAPTER_5_WINDOW } from "./chapters/chapter-5-window";
import { CHAPTER_5_DUSK } from "./chapters/chapter-5-dusk";
import { CHAPTER_5_GRAY } from "./chapters/chapter-5-gray";
import { CHAPTER_5_NIGHT } from "./chapters/chapter-5-night";
import { CHAPTER_5_MIRRORS } from "./chapters/chapter-5-mirrors";
import { CHAPTER_5_OPENING } from "./chapters/chapter-5-opening";
import { CHAPTER_5_PHOTO } from "./chapters/chapter-5-photo";
import { CHAPTER_5_PICTURE } from "./chapters/chapter-5-picture";
import { CHAPTER_5_POND } from "./chapters/chapter-5-pond";
import { CHAPTER_5_ATRIUM } from "./chapters/chapter-5-atrium";
import { CHAPTER_5_COURT } from "./chapters/chapter-5-court";
import { CHAPTER_5_SHADE } from "./chapters/chapter-5-shade";

export const COMICS: readonly Comic[] = [
  CHAPTER_1_OPENING,
  CHAPTER_1_PLAN_A,
  CHAPTER_1_SPROUT,
  CHAPTER_1_ACORN,
  CHAPTER_1_COACH,
  CHAPTER_1_ASK_WHY,
  CHAPTER_1_GO_AWAY,
  CHAPTER_1_GOOD_WHILE,
  CHAPTER_1_ONE_NIGHT,
  CHAPTER_2_OPENING,
  CHAPTER_2_PEARLS,
  CHAPTER_2_WRECK,
  CHAPTER_2_ROOF,
  CHAPTER_2_ROOF_CLEAR,
  CHAPTER_2_SLIDE,
  CHAPTER_2_RULES,
  CHAPTER_2_ICE,
  CHAPTER_2_REEDS,
  CHAPTER_2_CAME,
  CHAPTER_2_STUCK,
  CHAPTER_2_MARSH,
  CHAPTER_2_PRACTICE,
  CHAPTER_2_IDOL,
  CHAPTER_2_ENDING,
  CHAPTER_4_OPENING,
  CHAPTER_4_ROOF,
  CHAPTER_4_FIELD,
  CHAPTER_4_EDGE,
  CHAPTER_4_DOME,
  CHAPTER_4_BRIDGE,
  CHAPTER_4_NEST,
  CHAPTER_4_MORNING,
  CHAPTER_4_EVENING,
  CHAPTER_5_OPENING,
  CHAPTER_5_DOJO,
  CHAPTER_5_POND,
  CHAPTER_5_MIRRORS,
  CHAPTER_5_PHOTO,
  CHAPTER_5_PICTURE,
  CHAPTER_5_COURT,
  CHAPTER_5_SHADE,
  CHAPTER_5_DOORSTEP,
  CHAPTER_5_WINDOW,
  CHAPTER_5_ATRIUM,
  CHAPTER_5_GRAY,
  CHAPTER_5_DUSK,
  CHAPTER_5_NIGHT,
];

export const comicById = (id: string) => COMICS.find((c) => c.id === id);

/**
 * The longest a bubble, caption or reply may be, in characters (a Chinese,
 * Japanese or Korean one counting two): three lines of a wide panel at
 * 667 × 375 (docs/story/03-chapter-1.md, "How long a bubble may be").
 */
export const COMIC_LINE_MAX = 80;

/** Every line a comic's panels and replies show (not its title). */
export function comicLines(comic: Comic): MessageKey[] {
  return comic.pages.flatMap((page) => [
    ...page.panels.flatMap((panel) => [
      ...(panel.bubbles ?? []).map((b) => b.line),
      ...(panel.caption ? [panel.caption] : []),
      ...(panel.captionThen ?? []).map((c) => c.line),
      ...(panel.sounds ?? []).flatMap((s) =>
        typeof s.text === "string" ? [] : [s.text.line],
      ),
      ...(panel.props ?? []).flatMap((p) =>
        "picture" in p && p.words ? [p.words.line] : [],
      ),
    ]),
    ...(page.replies ?? []).map((r) => r.line),
  ]);
}
