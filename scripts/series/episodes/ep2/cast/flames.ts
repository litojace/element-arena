/**
 * Cindrake's two flames shine by themselves, whatever the room's lamps do, and
 * light what is near: its own shoulders, the bench, the box.
 */
import type { FigurePose } from "../../../engine/figures";
import type { Placed } from "../../../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../../../engine/studio";
import type { Place } from "../kitchen/lens";
import type { Lit } from "../kitchen/surfaces";

/** The tail's flame as the game draws it, and where the tail is joined on, in
 *  the body's own art units; its tip is on the viewer's right. */
const TAIL = {
  flame: new Path2D(
    "M166 137Q159 127 166 116Q169 121 171 122Q172 113 179 107Q186 122 180 133Q175 140 166 137Z",
  ),
  joint: { x: 106.88, y: 158.24 },
  /** How far out and up its middle is from the feet's middle, in heights. */
  out: 0.32,
  up: 0.26,
} as const;
const CREST_UP = 0.95;
/** How far before the body they shine, for its own front to catch the light. */
const BEFORE = 0.22;
const GLOW = [1.25, 0.72, 0.3] as const;
const REACH = { crest: 1.5, tail: 0.75 } as const;
const POWER = { crest: 0.5, tail: 0.35 } as const;

/** Whether its tail lies to the viewer's right. */
const tailSide = (facing: FigurePose["facing"]) =>
  facing === "down" || facing === "left" ? 1 : -1;

/** What a picture shows of `part`, but not where what is over it lies. */
function drawUncovered(studio: Studio, p: Placed, part: "flame" | "tail") {
  const { c, figures } = studio,
    order = figures.order(p.id);
  figures.drawOnly([part], { asPosed: true });
  studio.drawCell(p);
  figures.drawOnly(order.slice(order.indexOf(part) + 1), { asPosed: true });
  c.globalCompositeOperation = "destination-out";
  studio.drawCell(p);
  c.globalCompositeOperation = "source-over";
  figures.drawAgain();
}
function clipToTailFlame({ c, figures, sizeOf }: Studio, p: Placed) {
  const view = c.getTransform(),
    at = figures.joint(p.id, "tail"),
    size = sizeOf(p),
    unit = size * BODY_ART_IN_RIG;
  c.translate(p.x + at.x * size, p.y + at.y * size);
  c.rotate(at.turn);
  c.scale(unit * tailSide(figures.facing(p.id)), unit);
  c.translate(-TAIL.joint.x, -TAIL.joint.y);
  c.clip(TAIL.flame);
  c.setTransform(view);
}
/** Both flames alone, to lay over it unlit by the room. */
export function drawFlames(studio: Studio, p: Placed) {
  const { c } = studio;
  c.save();
  clipToTailFlame(studio, p);
  drawUncovered(studio, p, "tail");
  c.restore();
  // The crest goes under: what it clears away is not the tail's.
  c.save();
  const tail = new OffscreenCanvas(c.canvas.width, c.canvas.height);
  tail.getContext("2d")!.drawImage(c.canvas, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  drawUncovered(studio, p, "flame");
  c.drawImage(tail, 0, 0);
  c.restore();
}
/** What they give the room; `tall`: the crest's height against its own. */
export function flameLights(
  at: Place,
  facing: FigurePose["facing"],
  tall = 1,
): Lit[] {
  const lit = (x: number, up: number, which: keyof typeof REACH): Lit => ({
    at: { x: at.x + x, y: at.y + BEFORE, up: at.up + up },
    color: GLOW,
    reach: REACH[which] * Math.sqrt(tall),
    power: POWER[which] * Math.min(1.6, tall),
  });
  return [
    lit(0, CREST_UP, "crest"),
    lit(TAIL.out * tailSide(facing), TAIL.up, "tail"),
  ];
}
