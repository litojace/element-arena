/*
 * The words lying on the Plaza's ground, drawn over its painted picture in
 * the player's language each time the ground is put together
 * (plaza-painted.ts paintGround): the track's name in its infield and the
 * pitch's ad strips. The picture itself is painted once when the game is
 * built, with no words (docs/plaza-paint.md), so every language reads.
 */
import { t } from "../i18n";
import { canvasDisplay } from "../canvas-fonts";
import { fitText } from "./plaza-words";
import { paintPitchWords } from "./plaza-pitch-art";
import { PITCH, TRACK } from "./plaza-scene-layout";

/** The track's name, big and pale, across its infield. */
function paintTrackWords(g: CanvasRenderingContext2D) {
  const words = t("plaza.sign.dashTrack");
  const room = fitText(
    g,
    words,
    (s) => `400 ${s}px ${canvasDisplay()}`,
    50,
    34,
    TRACK.ri[0] * 1.5,
  );
  g.textAlign = "center";
  g.fillStyle = "rgba(255,255,255,.88)";
  g.fillText(words, TRACK.cx, TRACK.cy + 18, room);
}

/** Every word on the ground, in world px (the ground's own transform). */
export function paintGroundWords(g: CanvasRenderingContext2D) {
  paintTrackWords(g);
  paintPitchWords(g, PITCH);
}
