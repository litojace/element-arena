/** The card after the cold open: the series' name as the box's own stamp. */
import { K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { FRAME } from "../engine/camera";
import { newCanvas, paintProp } from "../engine/paint";
import type { SceneScript } from "../engine/scene";
import type { SceneFilm } from "../engine/stage";
import { ease } from "../engine/time";

const RED = "#c3202f",
  BARE = "#fbe9d8";
const planks = Array.from({ length: 9 }, (_, i) => {
  const x = i * 26 - 24;
  return `<rect x="${x}" y="-20" width="26" height="240" fill="${i % 2 ? "#4a2f20" : "#523524"}" ${K} stroke-width="1.6"/><path d="M${x + 9} 6c3 60 -3 110 2 180M${x + 18} 0c-2 50 3 90 0 140" fill="none" ${K} stroke-width="1" stroke-opacity=".5"/>`;
}).join("");

function stampOf(name: string) {
  const { canvas, c } = newCanvas(1000, 420);
  c.translate(500, 210);
  c.fillStyle = RED;
  c.beginPath();
  c.roundRect(-440, -150, 880, 300, 22);
  c.fill();
  c.strokeStyle = BARE;
  c.lineWidth = 9;
  c.strokeRect(-414, -124, 828, 248);
  c.font = "150px Anton";
  c.textAlign = "center";
  c.letterSpacing = "6px";
  c.fillStyle = BARE;
  c.fillText(name, 3, 58);
  return canvas;
}

export const nameCardFilm = (
  script: SceneScript,
  words: { name: string; episode: string; stampedAt: number },
): SceneFilm => ({
  script,
  async open({ c }) {
    const wood = await paintProp("name card", thinInk(planks), 7);
    const stamp = stampOf(words.name);
    return {
      castAt: () => [],
      poseAt: () => ({
        facing: "down",
        mood: "normal",
        mouth: "own",
        act: () => {},
      }),
      draw(t) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(
          wood.canvas,
          -80,
          -80,
          FRAME.width + 160,
          FRAME.height + 160,
        );
        const dark = c.createRadialGradient(540, 860, 200, 540, 860, 1150);
        dark.addColorStop(0, "rgba(10,6,10,.15)");
        dark.addColorStop(1, "rgba(10,6,10,.82)");
        c.fillStyle = dark;
        c.fillRect(0, 0, FRAME.width, FRAME.height);
        const down = ease(t, words.stampedAt - 0.1, words.stampedAt);
        c.save();
        c.translate(540, 800);
        c.rotate(-0.055);
        const size = (1.5 - 0.5 * down) * 0.92;
        c.scale(size, size);
        c.globalAlpha = down;
        c.drawImage(stamp, -500, -210);
        c.restore();
        c.save();
        c.globalAlpha = ease(t, words.stampedAt + 0.05, words.stampedAt + 0.25);
        c.font = "92px Anton";
        c.textAlign = "center";
        c.letterSpacing = "5px";
        c.lineJoin = "round";
        c.lineWidth = 18;
        c.strokeStyle = "#0d0d0f";
        c.strokeText(words.episode, 540, 1130);
        c.fillStyle = "#ffffff";
        c.fillText(words.episode, 540, 1130);
        c.restore();
      },
    };
  },
});
