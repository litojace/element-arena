/**
 * The faces of chapters 5 to 7 (sticker-art.ts has the others, and what an
 * entry is): from the Prism Promenade, Candlewax Peaks and Coilworks comics.
 */
import { AT_EASE } from "../../../boss-redesign/prismell-disco/moves";
import * as marks from "./marks";
import { crossed } from "./own-eyes";
import { champion } from "./place-figure";
import * as props from "./props";
import type { StickerArt } from "./sticker-art";

export const LATER_STICKER_ART: Record<string, StickerArt> = {
  /* ---- Chapter 5: the Prism Promenade ---- */
  "c5-shiny": {
    partsOff: { champion: "lumoth", without: [] },
    draw(c, [moth]) {
      champion(c, moth, { x: 128, top: 8, w: 262, bust: 240 });
      props.glint(c, 128, 46, 24);
    },
  },
  "c5-not-worried": {
    poses: [{ champion: "sunbara", pose: "idle", at: 0.3 }],
    draw(c, [capybara]) {
      props.pond(c, 128, 200, 218);
      champion(c, capybara, { x: 128, top: 14, w: 178, bust: 214 });
      props.ripples(c, 128, 203, 218);
    },
  },
  "c5-iconic": {
    poses: [{ champion: "halcyra", pose: "idle", at: 0.3 }],
    draw(c, [kingfisher]) {
      champion(c, kingfisher, { x: 122, top: 15, w: 178, bust: 240 });
      props.glint(c, 205, 92, 26);
    },
  },
  "c5-no-photos": {
    keeper: {
      id: "prismatail",
      // Its own glasses, pushed up over its eyes.
      pose: {
        look: "closed",
        mouth: "smirk",
        disco: { ...AT_EASE, shades: 1 },
      },
      // Half turned, so its spiral shows: from the front its head hides it.
      facing: 7,
    },
    draw(_c, _, keeperAt) {
      keeperAt({ x: 138, y: 222, scale: 1.03, without: /^ground/ });
    },
  },

  /* ---- Chapter 6: Candlewax Peaks ---- */
  "c6-hah": {
    keeper: {
      id: "emberwing",
      pose: { expr: "closed", mouth: "grin" },
      facing: 1,
    },
    draw(c, _, keeperAt) {
      keeperAt({ x: 128, y: 244, scale: 0.94 });
    },
  },
  "c6-sorry": {
    poses: [{ champion: "pyranda", pose: "idle", at: 0.3, mood: "hurt" }],
    draw(c, [panda]) {
      champion(c, panda, { x: 134, top: 22, w: 172, rot: 0.08 });
      marks.drop(c, 38, 96, 20, -0.35);
    },
  },
  "c6-look-good": {
    // Its tail would be cut at the picture's side; its flame needs the room.
    partsOff: {
      champion: "cindrake",
      without: ["tail"],
      above: 40,
      mood: "happy",
    },
    draw(c, [drake]) {
      champion(c, drake, { x: 112, top: 8, w: 276, bust: 236 });
      props.glint(c, 208, 58, 24);
    },
  },
  "c6-brave": {
    partsOff: { champion: "pyranda", without: [], mood: "focus" },
    draw(c, [panda]) {
      champion(c, panda, { x: 134, top: -14, w: 318, bust: 240 });
      marks.star(c, 42, 196, 20, -0.2);
    },
  },

  /* ---- Chapter 7: the Coilworks ---- */
  "c7-go": {
    partsOff: { champion: "voltkit", without: [] },
    draw(c, [kit]) {
      champion(c, kit, { x: 152, top: 2, w: 222, rot: 0.2 });
      props.speed(c, 78, 150, 50);
    },
  },
  "c7-stuck": {
    poses: [{ champion: "coilemur", pose: "idle", at: 0.3 }],
    partsOff: { champion: "voltkit", without: [], mood: "hurt" },
    draw(c, [lemur, kit]) {
      champion(c, kit, { x: 176, top: 76, w: 160, rot: 0.2 });
      champion(c, lemur, { x: 86, top: 26, w: 142 });
      marks.heart(c, 196, 60, 23, 0.15);
    },
  },
  "c7-sigh": {
    keeper: {
      id: "crackle",
      pose: { look: "idle", mouth: "flat", droop: 0.7, roll: 0.05 },
      facing: 0,
    },
    draw(c, _, keeperAt) {
      keeperAt({ x: 116, y: 240, scale: 1.4 });
      marks.steam(c, 182, 148, 24, 0.1);
    },
  },
  "c7-sock": {
    partsOff: { champion: "coilemur", without: ["eyes"] },
    draw(c, [lemur]) {
      champion(c, lemur, { x: 120, top: 0, w: 262, bust: 240 }, crossed);
      props.sock(c, 112, 158, 66, 0.12);
    },
  },
};
