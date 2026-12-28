/**
 * A cut in the battle's view made soft, for Reduce motion: the picture as
 * it is stays over the game and fades off what the camera shows next. The
 * game's own canvas is copied once, as it is drawn.
 */
import type Phaser from "phaser";

export const CROSS_FADE_MS = 500;

export function crossFade(game: Phaser.Game) {
  const { canvas } = game;
  const still = document.createElement("canvas");
  still.className = "story-cross-fade";
  still.setAttribute("aria-hidden", "true");
  still.width = canvas.width;
  still.height = canvas.height;
  // Its drawing buffer only holds the picture until the browser shows it.
  game.events.once("postrender", () => {
    still.getContext("2d")?.drawImage(canvas, 0, 0);
    still.style.cssText = `left:${canvas.offsetLeft}px;top:${canvas.offsetTop}px;width:${canvas.offsetWidth}px;height:${canvas.offsetHeight}px`;
    canvas.after(still);
    still.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: CROSS_FADE_MS,
      easing: "ease-in-out",
      fill: "both",
    }).onfinish = () => still.remove();
  });
}
