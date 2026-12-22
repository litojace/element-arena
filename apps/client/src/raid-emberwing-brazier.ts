/**
 * The Sky Terrace's braziers as they stand on their daises: the stone plinth,
 * the iron bowl, its coals and the rim's front lip that the flame sits behind.
 * Drawn once into the terrace's atlas (raid-emberwing-terrace.ts).
 */
import {
  TAU,
  crackLine,
  ellipsePath,
  rng,
  speckle,
  type AddPiece,
  type Ctx,
} from "./raid-emberwing-paint";

/** The brazier bowl's geometry (relative to the brazier's world point). */
export const RIM = { y: -10, rx: 32, ry: 13, irx: 27, iry: 9.6, iy: -9 };

/** The bowl rim (bronze), optionally only its front lip. */
function rimDraw(ctx: Ctx, front: boolean) {
  ctx.save();
  if (front) {
    ctx.beginPath();
    ctx.rect(-40, RIM.iy, 80, 30);
    ctx.clip();
  }
  ellipsePath(ctx, 0, RIM.y, RIM.rx, RIM.ry);
  ellipsePath(ctx, 0, RIM.iy, RIM.irx, RIM.iry);
  const g = ctx.createLinearGradient(
    -RIM.rx,
    RIM.y - RIM.ry,
    RIM.rx,
    RIM.y + RIM.ry,
  );
  g.addColorStop(0, "#e9c27c");
  g.addColorStop(0.32, "#b98a4a");
  g.addColorStop(0.7, "#6e4a22");
  g.addColorStop(1, "#3a220e");
  ctx.fillStyle = g;
  ctx.fill("evenodd");
  const r = rng(91);
  ctx.save();
  ellipsePath(ctx, 0, RIM.y, RIM.rx, RIM.ry);
  ellipsePath(ctx, 0, RIM.iy, RIM.irx, RIM.iry);
  ctx.clip("evenodd");
  for (let i = 0; i < 26; i++) {
    const a = r() * TAU,
      rr = 0.84 + r() * 0.14;
    ctx.fillStyle =
      r() < 0.55 ? "rgba(92,160,128,0.55)" : "rgba(40,22,10,0.45)";
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * RIM.rx * rr,
      RIM.y + Math.sin(a) * RIM.ry * rr,
      1 + r() * 1.6,
      0.6 + r(),
      0,
      0,
      TAU,
    );
    ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255,236,190,0.7)";
  ctx.beginPath();
  ctx.ellipse(
    0,
    RIM.y,
    RIM.rx - 0.6,
    RIM.ry - 0.6,
    0,
    Math.PI * 1.05,
    Math.PI * 1.75,
  );
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,226,170,0.55)";
  ctx.beginPath();
  ctx.ellipse(
    0,
    RIM.iy,
    RIM.irx + 0.4,
    RIM.iry + 0.4,
    0,
    Math.PI * 0.15,
    Math.PI * 0.85,
  );
  ctx.stroke();
  ctx.strokeStyle = "rgba(20,10,4,0.75)";
  ctx.beginPath();
  ctx.ellipse(0, RIM.y, RIM.rx, RIM.ry, 0, Math.PI * 0.05, Math.PI * 0.95);
  ctx.stroke();
  ctx.restore();
}

/** The brazier's pieces, back to front. */
export function brazierPieces(piece: AddPiece) {
  // ── Brazier body: stone plinth, bronze collar, wrought-iron bowl, rim, cold coals.
  // Anchor (42, 62) is the brazier's world point.
  piece("body", 84, 100, 0.5, 0.62, (ctx, k) => {
    ctx.scale(k, k);
    ctx.translate(42, 62);
    const r = rng(33);
    const top = 4,
      foot = 24,
      base = 31;
    const faces: [number, number, number, number, string, string][] = [
      [-17, -6, -18, -6.5, "#7a675b", "#5e4e45"],
      [-6, 6, -6.5, 6.5, "#5b4a41", "#47392f"],
      [6, 17, 6.5, 18, "#3c302a", "#2c221e"],
    ];
    for (const [x0, x1, b0, b1, c0, c1] of faces) {
      const g = ctx.createLinearGradient(0, top, 0, foot);
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0, top);
      ctx.lineTo(x1, top);
      ctx.lineTo(b1, foot);
      ctx.lineTo(b0, foot);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#86715f";
    ctx.beginPath();
    ctx.moveTo(-18, foot);
    ctx.lineTo(18, foot);
    ctx.lineTo(23, foot + 3);
    ctx.lineTo(-23, foot + 3);
    ctx.closePath();
    ctx.fill();
    for (const [x0, x1, c] of [
      [-23, -8, "#6a574b"],
      [-8, 8, "#4f3f36"],
      [8, 23, "#33281f"],
    ] as const) {
      ctx.fillStyle = c;
      ctx.fillRect(x0, foot + 3, x1 - x0, base - foot - 3);
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-17, top);
    ctx.lineTo(17, top);
    ctx.lineTo(18, foot);
    ctx.lineTo(23, foot + 3);
    ctx.lineTo(23, base);
    ctx.lineTo(-23, base);
    ctx.lineTo(-23, foot + 3);
    ctx.lineTo(-18, foot);
    ctx.closePath();
    ctx.clip();
    speckle(
      ctx,
      r,
      -24,
      top,
      48,
      base - top,
      260,
      "rgba(255,230,200,0.14)",
      "rgba(0,0,0,0.25)",
      0.9,
    );
    crackLine(ctx, r, -12, top + 3, 1.3, 4, 3.5, 0.6, "rgba(10,5,3,0.8)");
    crackLine(ctx, r, 9, foot + 1, -1.9, 3, 3, 0.6, "rgba(10,5,3,0.8)");
    ctx.fillStyle = "rgba(12,6,4,0.55)";
    ctx.fillRect(-20, 13, 40, 1.4);
    ctx.fillStyle = "rgba(255,220,180,0.18)";
    ctx.fillRect(-20, 14.4, 40, 0.8);
    let g = ctx.createLinearGradient(0, top, 0, top + 10);
    g.addColorStop(0, "rgba(8,4,3,0.6)");
    g.addColorStop(1, "rgba(8,4,3,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-24, top, 48, 10);
    g = ctx.createLinearGradient(10, 0, 23, 0);
    g.addColorStop(0, "rgba(255,110,40,0)");
    g.addColorStop(1, "rgba(255,120,50,0.38)");
    ctx.fillStyle = g;
    ctx.fillRect(10, top, 14, base - top);
    ctx.fillStyle = "rgba(20,12,8,0.9)";
    for (const [x, y, s] of [
      [-23, foot + 4, 2.2],
      [22, base - 1, 2.6],
      [-17, top + 1, 1.6],
      [16, foot - 2, 1.8],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.lineTo(x, y - s);
      ctx.lineTo(x + s, y + s * 0.4);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(255,226,190,0.35)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-6, top);
    ctx.lineTo(-6.5, foot);
    ctx.moveTo(-18, foot + 0.3);
    ctx.lineTo(18, foot + 0.3);
    ctx.stroke();
    // wrought-iron bowl
    ctx.beginPath();
    ctx.moveTo(-RIM.rx, RIM.y);
    ctx.bezierCurveTo(-RIM.rx + 1, RIM.y + 11, -14, 4, 0, 4);
    ctx.bezierCurveTo(14, 4, RIM.rx - 1, RIM.y + 11, RIM.rx, RIM.y);
    ctx.ellipse(0, RIM.y, RIM.rx, RIM.ry, 0, 0, Math.PI, false);
    ctx.closePath();
    g = ctx.createLinearGradient(-RIM.rx, 0, RIM.rx, 0);
    g.addColorStop(0, "#6c6c72");
    g.addColorStop(0.28, "#4a494f");
    g.addColorStop(0.65, "#26252a");
    g.addColorStop(1, "#141317");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 40; i++) {
      const x = -30 + r() * 60,
        y = RIM.y + r() * 16;
      ctx.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(x, y, 1.6 + r() * 1.5, 1 + r(), 0, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = `rgba(150,64,28,${0.2 + r() * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(
        -26 + r() * 52,
        RIM.y + 4 + r() * 10,
        1.5 + r() * 3,
        0.8 + r() * 1.4,
        0,
        0,
        TAU,
      );
      ctx.fill();
    }
    for (const x of [-18, 0, 18]) {
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(
        x * 1.55,
        RIM.y +
          RIM.ry * Math.sqrt(Math.max(0, 1 - (x * 1.55) ** 2 / RIM.rx ** 2)),
      );
      ctx.quadraticCurveTo(x * 1.2, RIM.y + 14, x * 0.55, 4);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    ctx.restore();
    g = ctx.createLinearGradient(-15, 0, 15, 0);
    g.addColorStop(0, "#4a2e14");
    g.addColorStop(0.25, "#d2a25a");
    g.addColorStop(0.5, "#8f6630");
    g.addColorStop(1, "#33200c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-15, 1, 30, 6, 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,236,190,0.55)";
    ctx.fillRect(-14, 1.2, 28, 0.8);
    for (const x of [-10, -3.5, 3.5, 10]) {
      ctx.fillStyle = "#3a240f";
      ctx.beginPath();
      ctx.arc(x, 4.2, 1.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(255,230,170,0.8)";
      ctx.beginPath();
      ctx.arc(x - 0.35, 3.8, 0.45, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(92,160,128,0.6)";
    ctx.fillRect(6, 5.2, 2.5, 1);
    ctx.fillRect(-12, 5.4, 1.8, 0.9);
    rimDraw(ctx, false);
    ctx.save();
    ellipsePath(ctx, 0, RIM.iy, RIM.irx, RIM.iry);
    ctx.clip();
    g = ctx.createLinearGradient(0, RIM.iy - RIM.iry, 0, RIM.iy + RIM.iry);
    g.addColorStop(0, "#3a2a22");
    g.addColorStop(0.45, "#16100d");
    g.addColorStop(1, "#0b0807");
    ctx.fillStyle = g;
    ctx.fillRect(-30, RIM.iy - 12, 60, 24);
    for (let i = 0; i < 22; i++) {
      const x = -22 + r() * 44,
        y = RIM.iy - 2 + r() * 9,
        s = 2 + r() * 2.6;
      ctx.fillStyle = "#2a2522";
      ctx.beginPath();
      ctx.ellipse(x, y, s, s * 0.7, r(), 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(200,190,180,0.22)";
      ctx.beginPath();
      ctx.ellipse(x - s * 0.25, y - s * 0.3, s * 0.5, s * 0.3, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  });
  // the rim's front lip again, drawn over the flame's base so it sits in the bowl
  piece("rimfront", 84, 100, 0.5, 0.62, (ctx, k) => {
    ctx.scale(k, k);
    ctx.translate(42, 62);
    rimDraw(ctx, true);
  });
  // glowing coal bed + warm light on the bowl's inner wall
  piece("coals", 84, 100, 0.5, 0.62, (ctx, k) => {
    ctx.scale(k, k);
    ctx.translate(42, 62);
    const r = rng(33 * 7);
    ctx.save();
    ellipsePath(ctx, 0, RIM.iy, RIM.irx, RIM.iry);
    ctx.clip();
    let g = ctx.createLinearGradient(0, RIM.iy - RIM.iry, 0, RIM.iy + 2);
    g.addColorStop(0, "rgba(255,150,60,0.75)");
    g.addColorStop(1, "rgba(255,90,20,0.05)");
    ctx.fillStyle = g;
    ctx.fillRect(-30, RIM.iy - 12, 60, 14);
    for (let i = 0; i < 26; i++) {
      const x = -23 + r() * 46,
        y = RIM.iy - 3 + r() * 10,
        s = 2 + r() * 2.8;
      g = ctx.createRadialGradient(x, y - s * 0.2, 0, x, y, s);
      g.addColorStop(0, "#fff2b0");
      g.addColorStop(0.35, "#ffa040");
      g.addColorStop(0.75, "#b4320c");
      g.addColorStop(1, "#3a0e05");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, s, s * 0.7, r(), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(255,190,100,0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(
      0,
      RIM.iy,
      RIM.irx + 0.8,
      RIM.iry + 0.8,
      0,
      Math.PI * 1.08,
      Math.PI * 1.92,
    );
    ctx.stroke();
  });
}
