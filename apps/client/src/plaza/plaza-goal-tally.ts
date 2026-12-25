/**
 * Orb Ball: how many goals a person at the pitch has scored this visit, as a
 * small ball and a number beside their name, so two friends can race. People
 * are on no side; the bots' score stands on the scoreboard. Nothing shows
 * before the first goal. The ball is painted once and stamped.
 */
import { GFX, type Sprite } from "../hub-art/gfx";
import { canvasDisplay } from "../canvas-fonts";

/** The ball's width with its ink, and the gaps: between ball and number, and
 * from the number to the name (px). */
const BALL = 15,
  GAP = 3,
  TO_NAME = 6;
const INK = "#10142a";

/** A football, lit from above: the word is the number's, this says of what. */
const ballArt = () =>
  GFX.memo("score-ball", (): Sprite =>
    GFX.sprite(18, 18, 9, 9, (g: CanvasRenderingContext2D) => {
      const r = BALL / 2 - 1,
        round = new Path2D();
      round.arc(0, 0, r, 0, 7);
      const light = g.createRadialGradient(-1.6, -2.4, 0.6, 0, 0, r + 1);
      light.addColorStop(0, "#ffffff");
      light.addColorStop(0.6, "#f3ecdc");
      light.addColorStop(1, "#b9b2c4");
      g.fillStyle = light;
      g.fill(round);
      g.save();
      g.clip(round);
      g.fillStyle = g.strokeStyle = INK;
      g.lineWidth = 0.8;
      const at = (a: number, d: number): [number, number] => [
        Math.sin(a) * d,
        -Math.cos(a) * d,
      ];
      const patch = new Path2D(),
        seams = new Path2D();
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5;
        patch.lineTo(...at(a, 2.5));
        seams.moveTo(...at(a, 2.5));
        seams.lineTo(...at(a, 5));
        // The next patches, cut by the ball's edge.
        const edge = new Path2D();
        edge.moveTo(...at(a, 4.7));
        edge.lineTo(...at(a - 0.42, 6.2));
        edge.lineTo(...at(a, 8));
        edge.lineTo(...at(a + 0.42, 6.2));
        g.fill(edge);
      }
      g.fill(patch);
      g.stroke(seams);
      g.restore();
      g.lineWidth = 1.6;
      g.strokeStyle = INK;
      g.stroke(round);
    }),
  );

/**
 * The ball and `goals`, left of a name `width` wide centred on (x, y): the
 * caller's alpha and outline hold, so they fade with the name.
 */
export function drawGoalTally(
  g: CanvasRenderingContext2D,
  goals: number,
  x: number,
  y: number,
  width: number,
) {
  if (!goals) return;
  const said = String(goals),
    { font, textAlign, fillStyle } = g,
    right = x - width / 2 - TO_NAME;
  g.font = `400 15px ${canvasDisplay()}`;
  g.textAlign = "right";
  g.fillStyle = "#fff8e6";
  const wide = g.measureText(said).width;
  g.strokeText(said, right, y + 1);
  g.fillText(said, right, y + 1);
  GFX.blit(g, ballArt(), right - wide - GAP - BALL / 2, y - 5);
  g.font = font;
  g.textAlign = textAlign;
  g.fillStyle = fillStyle;
}
