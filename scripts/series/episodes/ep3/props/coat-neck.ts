/** What a raincoat of the film has at its neck: Pyranda's hood, thrown back, or
 *  the wide flat collar of the other two. In the body's own art units. */
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import type { CoatCloth } from "./coat-cloth";

/** The hood, thrown back: one soft roll on each side of the neck, as the game
 *  cuts it (rainy-day/props/hood-down.ts). */
const NECK = { side: 84, front: 100 } as const,
  FAR = 0.6,
  NEAR = 0.78;
export function drawHood(
  c: CanvasRenderingContext2D,
  { cloth, neck: { cloth: lining }, ink }: CoatCloth,
  fromUs: boolean,
) {
  const x = fromUs ? NECK.front : NECK.side;
  for (const way of [-1, 1] as const) {
    const s = way * (fromUs ? 1 : way < 0 ? FAR : NEAR),
      at = (dx: number, y: number) => `${x + s * dx} ${y}`,
      roll = new Path2D(
        `M${at(1, 125)}Q${at(3, 113)} ${at(16, 106)}L${at(31, 107)}Q${at(35, 118)} ${at(24, 126)}Q${at(12, 131)} ${at(1, 125)}Z`,
      ),
      inside = new Path2D(
        `M${at(-1, 126)}Q${at(3, 111)} ${at(16, 103)}L${at(26, 103)}Q${at(12, 112)} ${at(7, 127)}Z`,
      ),
      light = c.createLinearGradient(x - 30, 108, x + 32, 129);
    light.addColorStop(0, mixHex(cloth.base, cloth.light, 0.45));
    light.addColorStop(0.55, cloth.base);
    light.addColorStop(1, mixHex(cloth.base, cloth.deep, 0.6));
    c.save();
    c.lineJoin = "round";
    c.strokeStyle = ink;
    c.lineWidth = CHAMPION_OUTLINE * 2;
    c.stroke(roll);
    c.fillStyle = light;
    c.fill(roll);
    c.clip(roll);
    c.fillStyle = lining.base;
    c.fill(inside);
    c.strokeStyle = cloth.deep;
    c.lineWidth = 1.2;
    c.stroke(inside);
    c.restore();
  }
}
/** From behind it hangs in one deep fold. */
export function drawHoodBehind(
  c: CanvasRenderingContext2D,
  { cloth, ink }: CoatCloth,
) {
  const hood = new Path2D(
    "M68 107Q100 115 132 107Q137 122 122 133Q110 143 100 143Q90 143 78 133Q63 122 68 107Z",
  );
  c.save();
  c.lineJoin = "round";
  c.strokeStyle = ink;
  c.lineWidth = CHAMPION_OUTLINE * 2;
  c.stroke(hood);
  const light = c.createLinearGradient(70, 110, 130, 140);
  light.addColorStop(0, mixHex(cloth.base, cloth.light, 0.3));
  light.addColorStop(1, mixHex(cloth.base, cloth.deep, 0.5));
  c.fillStyle = light;
  c.fill(hood);
  c.strokeStyle = cloth.deep;
  c.lineWidth = 1.3;
  c.stroke(new Path2D("M100 121V143"));
  c.restore();
}

/** One half of the collar, or all of it from behind, as the game cuts it
 *  (rainy-day/props/round-collar.ts): its line first, then its cloth, its lit
 *  edge and its seam. */
function drawFlat(
  c: CanvasRenderingContext2D,
  { neck: { cloth }, ink }: CoatCloth,
  [shape, seam, lit]: readonly [shape: string, seam: string, lit?: string],
  [from, to]: readonly [number, number],
) {
  const all = new Path2D(shape),
    light = c.createLinearGradient(from, 110, to, 127);
  light.addColorStop(0, mixHex(cloth.base, cloth.light, 0.45));
  light.addColorStop(0.55, cloth.base);
  light.addColorStop(1, mixHex(cloth.base, cloth.deep, 0.5));
  c.save();
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = ink;
  c.lineWidth = CHAMPION_OUTLINE * 2;
  c.stroke(all);
  c.fillStyle = light;
  c.fill(all);
  c.clip(all);
  c.strokeStyle = cloth.deep;
  c.globalAlpha = 0.6;
  c.lineWidth = 1;
  c.stroke(new Path2D(seam));
  if (lit) {
    c.strokeStyle = cloth.light;
    c.lineWidth = 2;
    c.stroke(new Path2D(lit));
  }
  c.restore();
}
const COLLAR = { far: 0.6, near: 0.74 } as const;
export function drawCollar(
  c: CanvasRenderingContext2D,
  coat: CoatCloth,
  fromUs: boolean,
) {
  const x = fromUs ? NECK.front : NECK.side;
  for (const way of [-1, 1] as const) {
    const s = way * (fromUs ? 1 : way < 0 ? COLLAR.far : COLLAR.near),
      at = (dx: number, y: number) => `${x + s * dx} ${y}`;
    drawFlat(
      c,
      coat,
      [
        `M${at(0.4, 116)}L${at(24, 106)}Q${at(31, 113)} ${at(28, 120)}Q${at(20, 129)} ${at(9, 128.6)}Q${at(0.6, 127)} ${at(0.4, 116)}Z`,
        `M${at(2.6, 121)}Q${at(4, 125.8)} ${at(10, 126)}Q${at(19, 126)} ${at(26, 118)}`,
      ],
      [x - 26, x + 26],
    );
  }
}
export const drawCollarBehind = (
  c: CanvasRenderingContext2D,
  coat: CoatCloth,
) =>
  drawFlat(
    c,
    coat,
    [
      "M70 107Q100 117 130 107Q134 115 129 121Q100 133 71 121Q66 115 70 107Z",
      "M73 119Q100 129.4 127 119",
      "M76 113Q88 118 98 118.6",
    ],
    [72, 128],
  );
