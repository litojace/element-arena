/**
 * The pets Reel (docs/instagram.md, "Reels first"): tiny stories of what
 * the game's pets really do (docs/pets.md), each a gag read without sound
 * (a cause, a surprise, the champion's reaction, a payoff), cut one after
 * another (story.ts), then the end card.
 */
import { canvas, H, W, type G } from "../christmas-reel/kit";
import { makeGag1 } from "./gag1";
import { makeGag2 } from "./gag2";
import { makeGag3 } from "./gag3";
import { makeGag4 } from "./gag4";
import { makeGag5 } from "./gag5";
import { makeGameLogo } from "../game-logo";
import { makeEndCard } from "./endcard";
import { GAGS, ORDER } from "./story";

/** The story still's words: lowered from the top to below the fighters' feet. */
const STORY_WORDS = 1040;

export type Gag = {
  length: number;
  frame: (g: G, t: number, clean?: boolean) => void;
};

export async function makeFilm() {
  const [made, endCard, logo] = await Promise.all([
    Promise.all([makeGag1(), makeGag2(), makeGag3(), makeGag4(), makeGag5()]),
    makeEndCard(),
    // TikTok's cut: where the words and the badge were.
    makeGameLogo({ top: 240, width: 600 }),
  ]);
  const byName = {
    G1: made[0],
    G2: made[1],
    G3: made[2],
    G4: made[3],
    G5: made[4],
  };
  const all = ORDER.map((k) => byName[k]);
  const gagsEnd = GAGS.reduce((a, b) => a + b, 0);
  const out = canvas(W, H);
  /** A moment of the film; with `story`, the story still: that moment with
   *  the end card's words whole, set low under the fighters; `clean`, the
   *  game's logo alone over the last two as they play on (TikTok's cut). */
  function frame(t: number, story?: number, clean = false) {
    let start = 0;
    for (const gag of all) {
      if (t < start + gag.length || gag === all[all.length - 1]) {
        out.g.setTransform(1, 0, 0, 1, 0, 0);
        gag.frame(out.g, t - start, clean);
        // The end card over the last scene as it plays on.
        if (story) endCard(out.g, 9, STORY_WORDS);
        else if (t >= gagsEnd)
          (clean ? logo : endCard)(out.g, t - gagsEnd - (clean ? 0.05 : 0));
        break;
      }
      start += gag.length;
    }
    return out.c;
  }
  /** Before the film's first frame (t < 0): what the opening shows. */
  function runUp(t: number) {
    out.g.setTransform(1, 0, 0, 1, 0, 0);
    made[0].runUp(out.g, t);
    out.g.setTransform(1, 0, 0, 1, 0, 0);
    return out.c;
  }
  return { frame, runUp };
}
