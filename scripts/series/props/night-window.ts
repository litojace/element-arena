/** What the round window shows on a night of rain: the forest, the rain past
 *  it, a twig of the tree they live in, and the drops on its glass. Its cross
 *  stays before it all. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { WINDOW } from "../engine/set-treehouse";
import { drawGlassDrops } from "./glass-drops";
import { paintNightForest } from "./night-forest";
import { paintRainTwig } from "./rain-twig";

/** How far its panes go, under the frame; half the width of its cross, and
 *  the knob in the middle of that. */
const PANES_R = 104;
const BAR = 3.55;
const KNOB = 11.4;
const SLANT = 0.16;

const random = rng(9);
const STREAKS = Array.from({ length: 130 }, () => {
  const near = random();
  return {
    x: random() * 240 - 120,
    from: random(),
    speed: 300 + near * 260,
    long: 9 + near * 20,
    wide: 0.16 + near * 0.32,
    alpha: 0.12 + near * 0.3,
  };
});
/** How far one falls before it starts again from over the window. */
const FALLS = 260;

function onlyThePanes(c: CanvasRenderingContext2D) {
  const { x, y } = WINDOW,
    r = PANES_R;
  const wood = [
    (p: Path2D) => p.rect(x - BAR, y - r, BAR * 2, r * 2),
    (p: Path2D) => p.rect(x - r, y - BAR, r * 2, BAR * 2),
    (p: Path2D) => p.arc(x, y, KNOB, 0, 7),
  ];
  // All of the round but that piece of wood, three times over.
  for (const piece of wood) {
    const but = new Path2D(),
      left = new Path2D();
    piece(but);
    left.arc(x, y, r, 0, 7);
    left.addPath(but);
    c.clip(left, "evenodd");
  }
}
function drawStreaks(c: CanvasRenderingContext2D, t: number, flash: number) {
  const { x, y } = WINDOW;
  c.lineCap = "round";
  c.strokeStyle = "#cfe0ff";
  for (const s of STREAKS) {
    const gone = (s.from * FALLS + t * s.speed) % FALLS;
    const fall = ((gone + FALLS) % FALLS) - FALLS / 2;
    const sx = x + s.x - fall * SLANT;
    c.globalAlpha = s.alpha * (1 + 0.8 * flash);
    c.lineWidth = s.wide;
    c.beginPath();
    c.moveTo(sx, y + fall);
    c.lineTo(sx + s.long * SLANT, y + fall - s.long);
    c.stroke();
  }
  c.globalAlpha = 1;
}
/** The rim of the frame throws its shade on the panes. */
function shadeOfTheFrame(c: CanvasRenderingContext2D) {
  const { x, y } = WINDOW,
    r = PANES_R;
  const g = c.createRadialGradient(x, y + 3, r * 0.8, x, y + 3, r * 1.03);
  g.addColorStop(0, "rgba(8,10,26,0)");
  g.addColorStop(1, "rgba(8,10,26,.6)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function paintNightWindow() {
  const drawForest = paintNightForest(),
    drawTwig = paintRainTwig();
  /** `flash`: how much lightning there is outside, 0 to 1; `bolt`: how bright
   *  one is that strikes in sight. */
  return (c: CanvasRenderingContext2D, t: number, flash = 0, bolt = 0) => {
    c.save();
    onlyThePanes(c);
    drawForest(c, t, flash, bolt);
    drawStreaks(c, t, flash);
    drawTwig(c, t, flash);
    drawGlassDrops(c, t, flash);
    shadeOfTheFrame(c);
    c.restore();
  };
}
