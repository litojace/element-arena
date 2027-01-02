/** Every story comic, by id (each chapter's data in chapters/). */
import type { MessageKey } from "../../i18n";
import type { Comic } from "./comic-types";
import { withActing } from "./acting/sheets";
import { withMusicRests } from "./reading-music";
import { withSounds } from "./soundscapes";
import { CHAPTER_1_OPENING } from "./chapters/chapter-1-opening";
import { CHAPTER_3_BOAT } from "./chapters/chapter-3-boat";
import { CHAPTER_3_GARDENER } from "./chapters/chapter-3-gardener";
import { CHAPTER_3_GATE, CHAPTER_3_GATE_HELD } from "./chapters/chapter-3-gate";
import { CHAPTER_3_OPENING } from "./chapters/chapter-3-opening";
import { CHAPTER_3_ROW } from "./chapters/chapter-3-row";
import { CHAPTER_3_MAZE } from "./chapters/chapter-3-maze";
import { CHAPTER_3_WICK, CHAPTER_3_WICK_LIT } from "./chapters/chapter-3-wick";
import {
  CHAPTER_3_HINT,
  CHAPTER_3_TEAHOUSE,
} from "./chapters/chapter-3-teahouse";
import {
  CHAPTER_3_BACK_ON,
  CHAPTER_3_WORKSHOP,
} from "./chapters/chapter-3-workshop";
import { CHAPTER_3_ROOF } from "./chapters/chapter-3-roof";
import { CHAPTER_3_YARD } from "./chapters/chapter-3-yard";
import { CHAPTER_3_SHADOW } from "./chapters/chapter-3-shadow";
import { CHAPTER_3_YAWN } from "./chapters/chapter-3-yawn";
import { CHAPTER_6_OPENING } from "./chapters/chapter-6-opening";
import { CHAPTER_6_CANYON } from "./chapters/chapter-6-canyon";
import { CHAPTER_6_WALL } from "./chapters/chapter-6-wall";
import { CHAPTER_6_WISHES } from "./chapters/chapter-6-wishes";
import { CHAPTER_6_WISHES_SAFE } from "./chapters/chapter-6-wishes-safe";
import { CHAPTER_6_SQUARE } from "./chapters/chapter-6-square";
import { CHAPTER_6_GROVE } from "./chapters/chapter-6-grove";
import { CHAPTER_6_FORTY_SEVEN } from "./chapters/chapter-6-forty-seven";
import { CHAPTER_6_OLD_RING } from "./chapters/chapter-6-old-ring";
import { CHAPTER_6_RING } from "./chapters/chapter-6-ring";
import { CHAPTER_6_STEPS } from "./chapters/chapter-6-steps";
import { CHAPTER_6_TERRACE } from "./chapters/chapter-6-terrace";
import { CHAPTER_6_LANDING } from "./chapters/chapter-6-landing";
import { CHAPTER_6_FESTIVAL } from "./chapters/chapter-6-festival";
import { CHAPTER_6_PROMISE } from "./chapters/chapter-6-promise";
import { CHAPTER_1_PLAN_A } from "./chapters/chapter-1-plan-a";
import { CHAPTER_1_PLAN_B } from "./chapters/chapter-1-plan-b";
import { CHAPTER_1_SPROUT } from "./chapters/chapter-1-sprout";
import { CHAPTER_1_PLAN_C } from "./chapters/chapter-1-plan-c";
import { CHAPTER_1_ACORN } from "./chapters/chapter-1-acorn";
import { CHAPTER_1_COACH } from "./chapters/chapter-1-coach";
import { CHAPTER_1_RUMP } from "./chapters/chapter-1-rump";
import { CHAPTER_1_RUMP_WON } from "./chapters/chapter-1-rump-won";
import { CHAPTER_1_CANYON } from "./chapters/chapter-1-canyon";
import { CHAPTER_1_ASK_WHY } from "./chapters/chapter-1-ask-why";
import { CHAPTER_1_KNOCK } from "./chapters/chapter-1-knock";
import { CHAPTER_1_KNOCK_WON } from "./chapters/chapter-1-knock-won";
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
import { CHAPTER_4_CAPTAIN } from "./chapters/chapter-4-captain";
import {
  CHAPTER_4_BACK_AGAIN,
  CHAPTER_4_EDGE,
} from "./chapters/chapter-4-edge";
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
import { CHAPTER_7_OPENING } from "./chapters/chapter-7-opening";
import { CHAPTER_7_ROOF } from "./chapters/chapter-7-roof";
import { CHAPTER_7_LAST_NOTE } from "./chapters/chapter-7-last-note";
import { CHAPTER_7_LISTEN } from "./chapters/chapter-7-listen";
import { CHAPTER_7_TRAM } from "./chapters/chapter-7-tram";
import { CHAPTER_7_MARKS } from "./chapters/chapter-7-marks";
import { CHAPTER_7_BAND } from "./chapters/chapter-7-band";
import { CHAPTER_7_BAND_AFTER } from "./chapters/chapter-7-band-after";
import { CHAPTER_7_YARD } from "./chapters/chapter-7-yard";
import { CHAPTER_7_BEAT } from "./chapters/chapter-7-beat";
import { CHAPTER_7_RING } from "./chapters/chapter-7-ring";
import { CHAPTER_7_ANSWER } from "./chapters/chapter-7-answer";
import { FINALE_OPENING } from "./chapters/finale-opening";
import { FINALE_TUNNEL } from "./chapters/finale-tunnel";
import { FINALE_REVEAL } from "./chapters/finale-reveal";
import { FINALE_SEED } from "./chapters/finale-seed";
import { FINALE_SHY } from "./chapters/finale-shy";
import { FINALE_BUMP } from "./chapters/finale-bump";
import { FINALE_EVENING } from "./chapters/finale-evening";

const CHAPTERS: readonly Comic[] = [
  CHAPTER_1_OPENING,
  CHAPTER_1_PLAN_A,
  CHAPTER_1_PLAN_B,
  CHAPTER_1_SPROUT,
  CHAPTER_1_PLAN_C,
  CHAPTER_1_ACORN,
  CHAPTER_1_COACH,
  CHAPTER_1_RUMP,
  CHAPTER_1_RUMP_WON,
  CHAPTER_1_CANYON,
  CHAPTER_1_ASK_WHY,
  CHAPTER_1_KNOCK,
  CHAPTER_1_KNOCK_WON,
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
  CHAPTER_3_OPENING,
  CHAPTER_3_ROW,
  CHAPTER_3_GARDENER,
  CHAPTER_3_MAZE,
  CHAPTER_3_WICK,
  CHAPTER_3_WICK_LIT,
  CHAPTER_3_TEAHOUSE,
  CHAPTER_3_HINT,
  CHAPTER_3_WORKSHOP,
  CHAPTER_3_BACK_ON,
  CHAPTER_3_ROOF,
  CHAPTER_3_GATE,
  CHAPTER_3_GATE_HELD,
  CHAPTER_3_YARD,
  CHAPTER_3_SHADOW,
  CHAPTER_3_BOAT,
  CHAPTER_3_YAWN,
  CHAPTER_4_OPENING,
  CHAPTER_4_ROOF,
  CHAPTER_4_FIELD,
  CHAPTER_4_CAPTAIN,
  CHAPTER_4_EDGE,
  CHAPTER_4_BACK_AGAIN,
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
  CHAPTER_6_OPENING,
  CHAPTER_6_CANYON,
  CHAPTER_6_WALL,
  CHAPTER_6_WISHES,
  CHAPTER_6_WISHES_SAFE,
  CHAPTER_6_SQUARE,
  CHAPTER_6_GROVE,
  CHAPTER_6_FORTY_SEVEN,
  CHAPTER_6_OLD_RING,
  CHAPTER_6_RING,
  CHAPTER_6_STEPS,
  CHAPTER_6_TERRACE,
  CHAPTER_6_LANDING,
  CHAPTER_6_FESTIVAL,
  CHAPTER_6_PROMISE,
  CHAPTER_7_OPENING,
  CHAPTER_7_ROOF,
  CHAPTER_7_LISTEN,
  CHAPTER_7_TRAM,
  CHAPTER_7_MARKS,
  CHAPTER_7_BAND,
  CHAPTER_7_BAND_AFTER,
  CHAPTER_7_YARD,
  CHAPTER_7_BEAT,
  CHAPTER_7_RING,
  CHAPTER_7_ANSWER,
  CHAPTER_7_LAST_NOTE,
  FINALE_OPENING,
  FINALE_TUNNEL,
  FINALE_REVEAL,
  FINALE_SEED,
  FINALE_SHY,
  FINALE_BUMP,
  FINALE_EVENING,
];

/** Each with its sheets in it: its sounds (soundscapes/), where it is read
 *  without music (reading-music.ts), and what everybody does as they talk
 *  (acting/sheets/). */
export const COMICS: readonly Comic[] = CHAPTERS.map(withActing)
  .map(withSounds)
  .map(withMusicRests);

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
