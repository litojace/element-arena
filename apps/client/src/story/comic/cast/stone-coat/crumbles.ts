/**
 * Terradon's stone breaks off it (ComicActor.stone): it shivers, a crack runs
 * out from where you poked it, and its pieces let go one after another, drop,
 * and break up where they land, into the rubble round its feet.
 */
import {
  GROUND,
  eased,
  through,
  type OnLayer,
  type Point,
  type StoneArt,
} from "./frame";
import { BREAKS, PIECES, trace } from "./pieces";

/** When things happen, ms from the poke. */
export const CRUMBLES = { cracks: 620, falls: 1180, every: 72, ends: 2800 };
/** How fast a crack runs, and a piece drops (pixels a second, and more). */
const CRACK_RUNS = 1500,
  GRAVITY = 1900;
/** How thick the stone is, seen at a break. */
const THICK = { x: 9, y: 12 };
const INSIDE = "#8b7357",
  CRACK = "#3a2a20",
  EDGE = "#fbe9c4";
/** A piece is gone into its dust this soon after it lands. */
const GONE_MS = 110;

/** The stones of the rubble in its picture, and the piece each is left by. */
const RUBBLE: readonly { box: readonly number[]; by: number }[] = [
  { box: [0, 440, 200, 160], by: 3 },
  { box: [600, 440, 200, 160], by: 12 },
];

/** How a piece goes: which way, and how it turns. */
const flight = ({ x, y }: Point, i: number) => ({
  vx: (x < 400 ? -1 : 1) * (70 + ((i * 47) % 60)) - (x < 250 ? 20 : 0),
  vy: -60 - ((i * 61) % 90) - (y < 200 ? 40 : 0),
  turns: (x < 400 ? -1 : 1) * (0.7 + ((i * 29) % 10) / 9),
});
const letsGo = (i: number) => CRUMBLES.falls + i * CRUMBLES.every;
/** How long it is on its way down, s. */
function falls(i: number) {
  const { middle } = PIECES[i],
    { vy } = flight(middle, i);
  const down = Math.max(20, GROUND - 62 - middle.y);
  return (-vy + Math.sqrt(vy * vy + 2 * GRAVITY * down)) / GRAVITY;
}

/** One piece's share of the stone's own picture. */
function drawPiece(g: CanvasRenderingContext2D, art: StoneArt, i: number) {
  g.save();
  g.beginPath();
  trace(g, PIECES[i].outline);
  g.clip();
  g.drawImage(art.stone, 0, 0);
  g.restore();
}

/** Its thickness where it broke: its own shape, moved behind itself. */
function drawThickness(g: CanvasRenderingContext2D, art: StoneArt, i: number) {
  g.save();
  g.translate(THICK.x, THICK.y);
  drawPiece(g, art, i);
  g.beginPath();
  trace(g, PIECES[i].outline);
  g.fillStyle = INSIDE;
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha *= 0.8;
  g.fill();
  g.restore();
}

/** What is still on it: the picture itself until a piece has gone (cut into
 *  pieces, a hair of the scene would show between them). */
function drawLeft(
  g: CanvasRenderingContext2D,
  art: StoneArt,
  on: readonly number[],
) {
  if (on.length === PIECES.length) return void g.drawImage(art.stone, 0, 0);
  for (const i of on) drawThickness(g, art, i);
  // (Only where a neighbour was: it doesn't grow out of its own outline, down
  // into the road it stands on.)
  g.save();
  g.globalCompositeOperation = "destination-in";
  g.drawImage(art.stone, 0, 0);
  g.restore();
  for (const i of on) drawPiece(g, art, i);
}

function drawCracks(g: CanvasRenderingContext2D, reach: number) {
  const run = new Path2D();
  for (const { from, to, far } of BREAKS)
    if (far < reach) {
      run.moveTo(from.x, from.y);
      run.lineTo(to.x, to.y);
    }
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.lineCap = "round";
  g.translate(2, 2.5);
  g.lineWidth = 2;
  g.strokeStyle = EDGE;
  g.stroke(run);
  g.translate(-2, -2.5);
  g.lineWidth = 3.6;
  g.strokeStyle = CRACK;
  g.stroke(run);
  g.restore();
}

/** The rubble as far as it has come: each side as its last pieces land. */
function drawRubble(g: CanvasRenderingContext2D, art: StoneArt, t: number) {
  for (const { box, by } of RUBBLE) {
    const at = letsGo(by) + falls(by) * 1000 - 60;
    const k = through(t, at, at + 260);
    if (!k) continue;
    const [x, y, w, h] = box;
    // It hops as it lands.
    const hop = Math.sin(Math.PI * k) * 26;
    g.save();
    g.globalAlpha *= Math.min(1, k * 3);
    g.drawImage(art.rubble, x, y, w, h, x, y - hop, w, h);
    g.restore();
  }
}

export function drawCrumbling(
  g: CanvasRenderingContext2D,
  art: StoneArt,
  t: number,
  onLayer: OnLayer,
  still: boolean,
) {
  const on = PIECES.map((_, i) => i).filter((i) => t < letsGo(i));
  drawRubble(g, art, t);
  if (on.length)
    onLayer((l) => {
      drawLeft(l, art, on);
      drawCracks(l, ((t - CRUMBLES.cracks) / 1000) * CRACK_RUNS);
    }, g);
  if (still) return;
  PIECES.forEach(({ middle }, i) => {
    const s = (t - letsGo(i)) / 1000,
      down = falls(i);
    if (s < 0 || s > down + GONE_MS / 1000) return;
    const { vx, vy, turns } = flight(middle, i);
    const at = Math.min(s, down);
    onLayer((l) => {
      l.globalAlpha = 1 - eased(s, down, down + GONE_MS / 1000);
      l.translate(
        middle.x + vx * at,
        middle.y + vy * at + (GRAVITY * at * at) / 2,
      );
      l.rotate(turns * at);
      l.scale(1 - at * 0.35, 1 - at * 0.35);
      l.translate(-middle.x, -middle.y);
      drawThickness(l, art, i);
      drawPiece(l, art, i);
    }, g);
  });
}
