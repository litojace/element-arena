import type { Vec } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { INK } from "../../fx-bits/current";
import { footShade, onDisc } from "../../ultimate-fx/solids";

/** Lightning Rod's rod: copper, on three legs, with rings of white china. */
const COPPER = { body: 0xcf7a3e, lit: 0xf6bd85, shade: 0x82401f },
  CHINA = { lit: 0xf4f7fb, shade: 0x9db0ca };
const LEGS = 12,
  /** Where the shaft starts, and how much of it slides out of the foot. */
  KNEE = 9,
  SHAFT = 38;
/** How far up its ball sits when it stands to its full height. */
const ROD_TOP = KNEE + SHAFT + 5;

/** Where its ball is: on top of a block, if that is where it was planted. */
export function rodBall(fx: Fx, at: Vec) {
  const foot = fx.resting(at, LEGS);
  return { x: foot.x, y: foot.y - ROD_TOP };
}

/** It at `at`, `up` 0 (folded into its foot) to 1 (standing). */
export function drawRod(fx: Fx, at: Vec, up: number, alpha: number) {
  if (alpha <= 0.02) return;
  const foot = fx.resting(at, LEGS),
    { x, y } = foot,
    g = fx.restLayer(foot),
    top = y - KNEE - SHAFT * up;
  fx.hidesShots({ x, y: foot.ground, half: 4, high: y - top });
  footShade(fx, x, y, 30, alpha, fx.shadeLayer(foot));
  legs(g, x, y, alpha);
  g.lineStyle(8, INK, alpha).lineBetween(x, y - KNEE + 2, x, top);
  g.lineStyle(4.6, COPPER.body, alpha).lineBetween(x, y - KNEE + 1, x, top);
  g.lineStyle(1.6, COPPER.lit, alpha).lineBetween(
    x - 1.5,
    y - KNEE,
    x - 1.5,
    top,
  );
  g.lineStyle(1.4, COPPER.shade, alpha).lineBetween(
    x + 1.6,
    y - KNEE,
    x + 1.6,
    top,
  );
  for (const share of [0.3, 0.55, 0.8])
    chinaRing(g, x, y - KNEE - SHAFT * up * share, alpha);
  ball(g, x, top - 5, alpha);
}

function legs(g: G, x: number, y: number, alpha: number) {
  // The leg behind first; then the two in front, the left one in the light.
  const feet = [-Math.PI / 2, Math.PI * 0.83, Math.PI * 0.17].map((a) =>
      onDisc(x, y, LEGS, a),
    ),
    tones = [COPPER.shade, COPPER.lit, COPPER.body];
  for (const foot of feet) {
    g.lineStyle(6, INK, alpha).lineBetween(x, y - KNEE, foot.x, foot.y);
    g.fillStyle(INK, alpha).fillCircle(foot.x, foot.y, 3.4);
  }
  feet.forEach((foot, i) => {
    g.lineStyle(3, tones[i], alpha).lineBetween(x, y - KNEE, foot.x, foot.y);
    g.fillStyle(tones[i], alpha).fillCircle(foot.x, foot.y, 1.8);
  });
}

function chinaRing(g: G, x: number, y: number, alpha: number) {
  g.fillStyle(INK, alpha).fillEllipse(x, y, 17, 8.6, 20);
  g.fillStyle(CHINA.shade, alpha).fillEllipse(x, y, 14, 5.8, 20);
  g.fillStyle(CHINA.lit, alpha).fillEllipse(x - 1, y - 0.9, 11, 3.6, 16);
}

function ball(g: G, x: number, y: number, alpha: number) {
  g.fillStyle(INK, alpha)
    .fillTriangle(x - 4, y - 3, x + 4, y - 3, x, y - 17)
    .fillCircle(x, y, 7.6);
  g.fillStyle(COPPER.lit, alpha).fillTriangle(
    x - 2,
    y - 4,
    x + 2,
    y - 4,
    x,
    y - 13.5,
  );
  g.fillStyle(COPPER.shade, alpha).fillCircle(x, y, 6);
  g.fillStyle(COPPER.body, alpha).fillCircle(x - 0.8, y - 0.8, 5);
  g.fillStyle(0xfff3e2, alpha).fillCircle(x - 2.2, y - 2.4, 1.7);
}
