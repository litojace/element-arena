// TEMPORARY drafts for chapters 5 to 7.
import type { StickerArt } from "./sticker-art";
import { championFigures, figureWithout } from "./champion-figure";
import { dieCut, stickerCanvas } from "./die-cut";
import { champion, keeper } from "./place-figure";
import * as marks from "./marks";
import * as props from "./props";
import { drawSticker } from "./sticker-art";
import { crossed } from "./own-eyes";
export const D: Record<string, StickerArt> = {
  "c5-shiny": {
    partsOff: { champion: "lumoth", without: [] },
    draw(c, [m]) {
      champion(c, m, { x: 128, top: 8, w: 262, bust: 240 });
      props.glint(c, 128, 46, 24);
    },
  },
  "c5-worried-a": {
    poses: [{ champion: "sunbara", pose: "idle", at: 0.3 }],
    draw(c, [b]) {
      props.pond(c, 128, 200, 218);
      champion(c, b, { x: 128, top: 14, w: 178, bust: 214 });
      props.ripples(c, 128, 203, 218);
    },
  },
  "c5-worried-b": {
    partsOff: { champion: "sunbara", without: ["eyes"] },
    draw(c, [b]) {
      champion(c, b, { x: 128, top: -20, w: 400, bust: 240 });
      props.sunglasses(c, 128, 176, 132, 0);
    },
  },
  "c5-iconic-b": {
    poses: [{ champion: "halcyra", pose: "idle", at: 0.3 }],
    draw(c, [h]) {
      champion(c, h, { x: 122, top: 15, w: 178, bust: 240 });
      props.glint(c, 205, 92, 26);
    },
  },
  "c5-photos-a": {
    draw(c) {
      keeper(c, "prismatail", { look: "closed", mouth: "flat", hrot: 0.16, hy: -8 }, 7, { x: 137, y: 226, scale: 1.06 });
      props.flash(c, 44, 56, 25);
    },
  },
  "c5-photos-b": {
    draw(c) {
      keeper(c, "prismatail", { look: "closed", mouth: "smirk" }, 0, { x: 128, y: 252, scale: 1.42, bust: 240 });
      props.sunglasses(c, 128, 166, 104);
    },
  },
  "c5-glare": {
    partsOff: { champion: "lumoth", without: [], mood: "happy" },
    draw(c, [m]) {
      champion(c, m, { x: 128, top: 8, w: 262, bust: 240 });
      props.sunglasses(c, 128, 134, 124, 0.14);
    },
  },
  "c6-hah": {
    draw(c) {
      keeper(c, "emberwing", { expr: "closed", mouth: "grin", al: "up", ar: "up" }, 0, { x: 128, y: 246, scale: 1 });
    },
  },
  "c6-sorry": {
    poses: [{ champion: "pyranda", pose: "idle", at: 0.3, mood: "hurt" }],
    draw(c, [p]) {
      champion(c, p, { x: 134, top: 22, w: 172, rot: 0.08 });
      marks.drop(c, 38, 96, 20, -0.35);
    },
  },
  "c6-say-that": {
    partsOff: { champion: "cindrake", without: ["tail"], above: 40, mood: "focus" },
    draw(c, [d]) {
      champion(c, d, { x: 112, top: 8, w: 276, bust: 236 });
      marks.vein(c, 208, 58, 22);
    },
  },
  "c6-look-good": {
    partsOff: { champion: "cindrake", without: ["tail"], above: 40, mood: "happy" },
    draw(c, [d]) {
      champion(c, d, { x: 112, top: 8, w: 276, bust: 236 });
      props.glint(c, 208, 58, 24);
    },
  },
  "c6-brave-a": {
    partsOff: { champion: "pyranda", without: [], mood: "happy" },
    draw(c, [p]) {
      champion(c, p, { x: 134, top: -14, w: 318, bust: 240 });
      marks.star(c, 42, 196, 20, -0.2);
    },
  },
  "c6-brave-b": {
    partsOff: { champion: "pyranda", without: [], mood: "focus" },
    draw(c, [p]) {
      champion(c, p, { x: 134, top: -14, w: 318, bust: 240 });
      marks.star(c, 42, 196, 20, -0.2);
    },
  },
  "c7-go": {
    partsOff: { champion: "voltkit", without: [] },
    draw(c, [v]) {
      champion(c, v, { x: 152, top: 2, w: 222, rot: 0.2 });
      props.speed(c, 78, 150, 50);
    },
  },
  "c7-stuck": {
    poses: [{ champion: "coilemur", pose: "idle", at: 0.3 }],
    partsOff: { champion: "voltkit", without: [], mood: "hurt" },
    draw(c, [l, v]) {
      champion(c, v, { x: 176, top: 76, w: 160, rot: 0.2 });
      champion(c, l, { x: 86, top: 26, w: 142 });
      marks.heart(c, 196, 60, 23, 0.15);
    },
  },
  "c7-sigh": {
    draw(c) {
      keeper(c, "crackle", { look: "idle", mouth: "flat", droop: 0.7, roll: 0.05 }, 0, { x: 116, y: 240, scale: 1.4 });
      marks.steam(c, 190, 150, 24, 0.1);
    },
  },
  "c7-did-so": {
    draw(c) {
      keeper(c, "fizz", { look: "idle", mouth: "open", droop: -0.2, spread: 0.02, roll: -0.08 }, 0, { x: 122, y: 240, scale: 1.4 });
      props.bolt(c, 210, 64, 58, 0.2);
    },
  },
  "c7-sock": {
    partsOff: { champion: "coilemur", without: ["eyes"] },
    draw(c, [l]) {
      champion(c, l, { x: 120, top: 0, w: 262, bust: 240 }, crossed);
      props.sock(c, 112, 158, 66, 0.12);
    },
  },
};
export async function drafts(only: string[] = []) {
  const out: Record<string, string> = {};
  for (const [id, art] of Object.entries(D)) {
    if (only.length && !only.some((o) => id.startsWith(o))) continue;
    const { canvas, c } = stickerCanvas();
    c.imageSmoothingQuality = "high";
    const f = await championFigures(art.poses ?? []);
    if (art.partsOff) f.push(await figureWithout(art.partsOff));
    art.draw(c, f);
    try { out[id] = dieCut(canvas, id).toDataURL(); } catch (e) { out[id + "-UNCUT-" + String(e).split("(").pop()!.replace(/\W/g, "")] = canvas.toDataURL(); }
  }
  return out;
}
void drawSticker;
