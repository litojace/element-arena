/**
 * What each sticker shows (docs/story-stickers.md): one face from its
 * chapter's comic, close enough to read in a chat bubble, with the comic's
 * marks round it. Drawn in a STICKER_SIZE square; die-cut.ts adds the rim.
 * A new chapter's stickers are entries here and in the shared catalogue.
 */
import type { CharacterId } from "@arena/shared";
import { creatureSvgRenderer, type Mood } from "../../../creature-design";
import { LATER_STICKER_ART } from "./art-chapters-5-7";
import {
  championFigures,
  figureWithout,
  type Figure,
  type PartsOff,
  type Pose,
} from "./champion-figure";
import { HUM } from "../../fawnfare/dress";
import { drawHuggingForeleg } from "./cragmuff-hug";
import { STICKER_SIZE } from "./die-cut";
import { fawnFigure, type FawnOrder } from "./fawn-figure";
import { hiccup } from "./fawn-hiccup";
import {
  keeperPieces,
  type KeeperOrder,
  type KeeperWithFigure,
} from "./keeper-figure";
import * as marks from "./marks";
import { asleep, awkward } from "./own-eyes";
import { champion, fawn, keeper, type KeeperPlace } from "./place-figure";

type Ctx = CanvasRenderingContext2D;

export interface StickerArt {
  /** The champion poses it needs, painted before it is drawn. */
  poses?: readonly Pose[];
  /** A champion less some parts; its picture comes after the poses. */
  partsOff?: PartsOff;
  /** Fawnfare, in this pose; its picture comes last. */
  fawn?: FawnOrder;
  /** The Keeper it shows, in this pose: `draw` puts it where it stands. */
  keeper?: KeeperOrder;
  draw(c: Ctx, figures: Figure[], keeperAt: (place: KeeperPlace) => void): void;
}

/** A bust shows no legs: cut short, they read as stumps. */
const LEGS = /^leg/;

export const STICKER_ART: Record<string, StickerArt> = {
  /* ---- Chapter 1: the Stonewool Vale ---- */
  "c1-hmph": {
    keeper: {
      id: "grumblecrag",
      pose: { expr: "closed", mouth: "pout" },
      facing: 1,
    },
    draw(c, _, keeperAt) {
      keeperAt({ x: 107, y: 247, scale: 0.8, round: true });
    },
  },
  "c1-nap": {
    partsOff: { champion: "terradon", without: ["eyes"] },
    draw(c, [turtle]) {
      champion(c, turtle, { x: 112, top: 16, w: 284, bust: 238 }, asleep);
      marks.snore(c, 184, 82, 26);
      marks.snore(c, 212, 44, 33);
    },
  },
  "c1-hello": {
    poses: [{ champion: "wombolder", pose: "idle", at: 0.3, mood: "happy" }],
    draw(c, [bear]) {
      champion(c, bear, { x: 128, top: 24, w: 196, bust: 222 });
      marks.dugEarth(c, 128, 222, 206);
      marks.clod(c, 28, 112, 8);
      marks.clod(c, 226, 96, 9);
    },
  },
  "c1-dizzy": {
    poses: [{ champion: "wombolder", pose: "idle", at: 0.3, mood: "dizzy" }],
    draw(c, [bear]) {
      champion(c, bear, { x: 128, top: 52, w: 216, rot: -0.07, bust: 240 });
      marks.star(c, 42, 46, 20, -0.2);
      marks.star(c, 130, 38, 17, 0.2);
      marks.star(c, 214, 50, 21, 0.25);
    },
  },

  /* ---- Chapter 2: the tide ---- */
  "c2-awkward": {
    partsOff: { champion: "tidefin", without: ["eyes"] },
    draw(c, [fish]) {
      champion(c, fish, { x: 128, top: 2, w: 236, bust: 236 }, awkward);
      marks.drop(c, 212, 50, 21, 0.2);
    },
  },
  "c2-royal": {
    keeper: {
      id: "tidewyrm",
      pose: {
        // Eyes shut, laughing, both claws up: as expected.
        expr: "closed",
        mouth: "grin",
        legF: "up",
        h: 44,
      },
      facing: 0,
    },
    draw(c, _, keeperAt) {
      keeperAt({ x: 134, y: 214, scale: 0.8 });
      marks.star(c, 72, 88, 19, -0.2);
    },
  },
  "c2-oops": {
    poses: [{ champion: "glacelle", pose: "idle", at: 0.9, mood: "happy" }],
    draw(c, [moth]) {
      // Whole: her body is small under so round a head.
      champion(c, moth, { x: 122, top: 10, w: 160 });
      marks.drop(c, 206, 50, 21, 0.25);
    },
  },
  "c2-stay": {
    keeper: {
      id: "tidewyrm",
      // Its claws hanging.
      pose: { expr: "sad", mouth: "frown", exposed: 1 },
      facing: 0,
    },
    draw(c, _, keeperAt) {
      keeperAt({ x: 131, y: 172, scale: 0.72 });
      // Beside its eyes.
      marks.drop(c, 91, 152, 11);
      marks.drop(c, 171, 152, 11);
    },
  },

  /* ---- Chapter 3: the shadow ---- */
  "c3-boo": {
    poses: [{ champion: "duskveil", pose: "wave", at: 0.6, mood: "happy" }],
    draw(c, [ghost]) {
      champion(c, ghost, { x: 130, top: 14, w: 164 });
    },
  },
  "c3-which": {
    keeper: {
      id: "gloomshade",
      pose: { look: "idle", mouth: "grin" },
      facing: 0,
    },
    draw(_c, _, keeperAt) {
      for (const x of [88, 190])
        keeperAt({ x, y: 162, scale: 0.62, alpha: 0.8 });
      keeperAt({ x: 142, y: 222, scale: 1 });
    },
  },
  "c3-sneaky": {
    poses: [{ champion: "shadopus", pose: "idle", at: 0.3 }],
    draw(c, [octopus]) {
      champion(c, octopus, { x: 134, top: 20, w: 204, rot: 0.06, bust: 184 });
      marks.rock(c, 128, 222, 206, 88);
    },
  },
  "c3-not-cute": {
    // Their lantern (their "tail" part) would show as a scrap at the hem.
    partsOff: { champion: "duskveil", without: ["tail"], mood: "focus" },
    draw(c, [ghost]) {
      champion(c, ghost, { x: 117, top: 16, w: 344, bust: 239 });
      marks.vein(c, 208, 62, 22);
    },
  },

  /* ---- Chapter 4: the dream ---- */
  "c4-yawn": {
    keeper: {
      id: "somnara",
      pose: { expr: "closed", mouth: "open" },
      facing: 0,
    },
    draw(c, _, keeperAt) {
      keeperAt({ x: 135, y: 230, scale: 0.67 });
      // Out of its hammock, between its horn and its cap.
      marks.snore(c, 118, 82, 19);
      marks.snore(c, 130, 46, 25);
    },
  },
  "c4-mochi": {
    poses: [{ champion: "astrabun", pose: "idle", at: 0.3, mood: "happy" }],
    draw(c, [bunny]) {
      champion(c, bunny, { x: 140, top: 14, w: 166, bust: 240 });
      marks.mochi(c, 62, 208, 27);
      marks.heart(c, 58, 72, 21, -0.2);
    },
  },
  "c4-surprise": {
    poses: [{ champion: "mystowl", pose: "idle", at: 0.3 }],
    draw(c, [owl]) {
      champion(c, owl, { x: 118, top: 20, w: 206, bust: 240 });
      marks.bang(c, 218, 160, 66, 0.18);
    },
  },
  "c4-help": {
    poses: [{ champion: "astrabun", pose: "idle", at: 0.3, mood: "hurt" }],
    draw(c, [bunny]) {
      champion(c, bunny, { x: 136, top: 14, w: 166, bust: 240 });
      marks.drop(c, 44, 92, 18, -0.3);
      marks.shakes(c, 46, 168, 40, -1);
      marks.shakes(c, 210, 168, 40, 1);
    },
  },

  ...LATER_STICKER_ART,

  /* ---- The finale: Fawnfare (only for who finished it: `secret`) ---- */
  "finale-note": {
    fawn: {
      stage: "tuned",
      move: "rest",
      facing: "down",
      expression: "happy",
      without: LEGS,
    },
    draw(c, [fawnfare]) {
      fawn(c, fawnfare, { x: 122, y: 240, scale: 1.56, bust: 240 });
      marks.note(c, 200, 80, 54, HUM, 0.1);
    },
  },
  "finale-hug": {
    fawn: {
      stage: "tuned",
      move: "rest",
      facing: "down",
      expression: "happy",
      eyes: "humming",
      // Cragmuff's foreleg is round it there.
      without: LEGS,
      // Its head laid on the wool, the buds clear of his chin.
      adjust(pose) {
        pose.head = { ...pose.head, dx: -9, dy: 5, rot: -0.34 };
        pose.fork = 0.62;
      },
    },
    keeper: {
      id: "grumblecrag",
      pose: { expr: "closed", mouth: "flat" },
      facing: 0,
    },
    draw(c, [fawnfare], keeperAt) {
      const cragmuff = () =>
        keeperAt({
          x: 110,
          y: 206,
          scale: 0.7,
          round: true,
          without: /^leg/,
        });
      cragmuff();
      fawn(c, fawnfare, { x: 168, y: 239, scale: 1, round: true });
      drawHuggingForeleg(c, {
        shoulder: { x: 82, y: 177 },
        elbow: { x: 96, y: 206 },
        paw: { x: 135, y: 220 },
        toes: 0.04,
      });
      // His wool again, over the top of that foreleg.
      c.save();
      c.beginPath();
      c.ellipse(80, 185, 23, 14, 0, 0, Math.PI * 2);
      c.clip();
      cragmuff();
      c.restore();
      marks.heart(c, 214, 48, 21, 0.15);
    },
  },
  "finale-hic": {
    fawn: {
      stage: "newborn",
      move: "rest",
      facing: "down",
      expression: "scared",
      // A bust, no legs cut short; its mouth and cheeks are the hiccup's.
      without: /^(leg|mouth$|cheeks$)/,
    },
    draw(c, [fawnfare]) {
      fawn(c, fawnfare, { x: 128, y: 243, scale: 1.68, bust: 240 });
      hiccup(c, 128, 165);
      marks.bubble(c, 189, 81, 9);
      marks.bubble(c, 213, 46, 18);
    },
  },
  "finale-bump": {
    fawn: {
      stage: "tuned",
      move: "headbutt",
      facing: "down",
      expression: "determined",
      t: 0.42,
      without: LEGS,
    },
    draw(c, [fawnfare]) {
      fawn(c, fawnfare, { x: 128, y: 258, scale: 1.68, bust: 240 });
      marks.steam(c, 176, 190, 20, 0.2);
      c.save();
      c.translate(STICKER_SIZE, 0);
      c.scale(-1, 1);
      marks.steam(c, 176, 190, 20, 0.2);
      c.restore();
    },
  },
};

/** Paint a sticker's drawing, without its rim, on `c`. */
export async function drawSticker(c: Ctx, id: string) {
  const art = STICKER_ART[id];
  if (!art) throw new Error(`sticker-art: no drawing for the sticker "${id}"`);
  const figures = await championFigures(art.poses ?? []);
  if (art.partsOff) figures.push(await figureWithout(art.partsOff));
  if (art.fawn) figures.push(await fawnFigure(art.fawn));
  art.draw(c, figures, (place) => {
    if (!art.keeper)
      throw new Error(`sticker-art: "${id}" draws a Keeper it doesn't name`);
    keeper(c, art.keeper, place);
  });
}

/** Every champion a sticker shows: in which ones, and in which moods. */
export function championsShown() {
  const shown = new Map<
    CharacterId,
    { stickers: string[]; moods: Set<Mood> }
  >();
  const add = (id: CharacterId, sticker: string, mood: Mood = "normal") => {
    const at = shown.get(id) ?? { stickers: [], moods: new Set() };
    if (!at.stickers.includes(sticker)) at.stickers.push(sticker);
    at.moods.add(mood);
    shown.set(id, at);
  };
  for (const [sticker, { poses, partsOff }] of Object.entries(STICKER_ART)) {
    for (const p of poses ?? []) add(p.champion, sticker, p.mood);
    if (partsOff) add(partsOff.champion, sticker, partsOff.mood);
  }
  return shown;
}

/**
 * Each of those champions' drawing in those moods, as the game has it now: as
 * it stands, and with its arms raised, which some of them wave with.
 */
export const championDrawings = (): Record<string, string> =>
  Object.fromEntries(
    [...championsShown()].map(([id, { moods }]) => [
      id,
      [...moods]
        .sort()
        .flatMap((m) =>
          (["rest", "raised"] as const).map(
            (arms) =>
              `${m}\0${creatureSvgRenderer(id, "down", m, undefined, false, arms)()}\0`,
          ),
        )
        .join(""),
    ]),
  );

/** Every Keeper a sticker shows, and in which ones. */
export function keepersShown() {
  const shown = new Map<KeeperWithFigure, string[]>();
  for (const [sticker, { keeper }] of Object.entries(STICKER_ART))
    if (keeper)
      shown.set(keeper.id, [...(shown.get(keeper.id) ?? []), sticker]);
  return shown;
}

/** Where the fight's code puts each of those Keepers' pieces now, in its stickers' poses. */
export const keeperPlacements = (): Record<string, string> =>
  Object.fromEntries(
    [...keepersShown()].map(([id, stickers]) => [
      id,
      JSON.stringify(
        stickers.map((sticker) => keeperPieces(STICKER_ART[sticker]!.keeper!)),
        // To a thousandth: the page and the test may round the last digit apart.
        (_, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v),
      ),
    ]),
  );
