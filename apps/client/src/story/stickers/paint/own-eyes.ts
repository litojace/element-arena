/**
 * The faces no fight mood has, drawn over a champion without its eyes
 * (champion-figure.ts `figureWithout`), in the creature's own units: its
 * front eyes sit at x 79 and 121, y 93 (creature-design.ts).
 */
type Ctx = CanvasRenderingContext2D;

const INK = "#1b1420";
const EYE_X = [79, 121];
const EYE_Y = 93;

/** Shut in sleep: two lids curving down, with a lash each. */
export function asleep(c: Ctx) {
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.lineCap = "round";
  EYE_X.forEach((x) => {
    c.beginPath();
    c.moveTo(x - 11, EYE_Y - 1);
    c.quadraticCurveTo(x, EYE_Y + 10, x + 11, EYE_Y - 1);
    c.stroke();
  });
}

/** Wide open, looking anywhere but at you, over a grin of clenched teeth. */
export function awkward(c: Ctx) {
  for (const x of EYE_X) {
    c.beginPath();
    c.ellipse(x, EYE_Y, 12, 13.5, 0, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();
    c.beginPath();
    c.arc(x + 6, EYE_Y - 3, 5.2, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    c.arc(x + 7.6, EYE_Y - 5, 1.7, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
  }
  c.beginPath();
  c.roundRect(83, 107, 34, 10, 5);
  c.fillStyle = "#ffffff";
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 2.6;
  c.stroke();
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(84, 112);
  c.lineTo(116, 112);
  for (const x of [91.5, 100, 108.5]) {
    c.moveTo(x, 107);
    c.lineTo(x, 117);
  }
  c.stroke();
}

/** Wide open and crossed, at something on the end of its nose. */
export function crossed(c: Ctx) {
  EYE_X.forEach((x, i) => {
    const inward = i ? -1 : 1;
    c.beginPath();
    c.ellipse(x, EYE_Y, 13, 14.5, 0, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();
    c.beginPath();
    c.arc(x + inward * 6, EYE_Y + 4, 5.6, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    c.arc(x + inward * 6 + 1.6, EYE_Y + 2, 1.8, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
  });
}
