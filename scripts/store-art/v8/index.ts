/**
 * "Open-mic night" (the owner's pick, 15 Dec): the App Store header (21:9)
 * and search results (3:2) art (docs/store/creative-assets.md). It draws the
 * game's own champions, pets and tokens in vectors, keeps its key characters
 * in Apple's safe area, cuts no character on the stage at the canvas edge and
 * carries no words. v8 is played by the champions as version 1 drew them, v9
 * by the 2.0 ones.
 */
import { FIGHTER_IDS } from "../../../packages/shared/src/index";
import {
  redesignOf,
  useRedesign,
} from "../../../apps/client/src/champion-redesign/registry";
import { guide, type Format } from "../v7/kit";
import { NEW_CAST } from "../v9/new-cast";
import { CLASSIC_CAST } from "./classic-cast";
import { spotlight } from "./spotlight";

/** Draws with every champion as version 1 drew it. */
function inClassic<T>(draw: () => T): T {
  const designs = FIGHTER_IDS.map((id) => [id, redesignOf(id)] as const);
  designs.forEach(([id]) => useRedesign(id, null));
  try {
    return draw();
  } finally {
    designs.forEach(([id, design]) => useRedesign(id, design ?? null));
  }
}

const NIGHTS: Record<string, (f: Format) => string> = {
  v8: (f) => inClassic(() => spotlight(f, CLASSIC_CAST)),
  v9: (f) => spotlight(f, NEW_CAST),
};

export const isOpenMic = (art: string) => art in NIGHTS;
/** The key art for one placement; guides draws Apple's art safe area on it. */
export const openMicNight = (art: string, f: Format, guides = false) =>
  NIGHTS[art](f) + (guides ? guide(f.safe) : "");
