/** Coach Cocoa's whistle, hung on its rig in the camp (chapter 1, panel 8a). */
import { css, ink, pen, type Ctx } from "./brush";
import { VALE } from "./palette";

export const WHISTLE_SIZE = { w: 200, h: 200 } as const;

/** Coach Cocoa's whistle, brass, on its cord. */
export function whistle(c: Ctx) {
  // The cord, from under its chin.
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(100 + d * 66, 58);
    c.quadraticCurveTo(100 + d * 40, 92, 100, 102);
    c.lineCap = "round";
    c.lineWidth = pen(15);
    c.strokeStyle = css(VALE.woodShade);
    c.stroke();
    c.lineWidth = pen(9);
    c.strokeStyle = "#c2452f";
    c.stroke();
  }
  // Its round body and its mouthpiece.
  const shape = () => {
    c.beginPath();
    c.moveTo(58, 108);
    c.lineTo(152, 108);
    c.lineTo(152, 134);
    c.lineTo(122, 136);
    c.arc(90, 146, 38, -0.28, Math.PI * 1.24);
    c.closePath();
  };
  shape();
  const brass = c.createLinearGradient(56, 104, 126, 186);
  brass.addColorStop(0, "#ffe9a6");
  brass.addColorStop(0.45, "#e2ad3d");
  brass.addColorStop(1, "#97631d");
  c.fillStyle = brass;
  c.fill();
  ink(c, 6, 0.9);
  // Its slot, the pea in it, and the light on its curve.
  c.beginPath();
  c.roundRect(82, 110, 30, 11, 4);
  c.fillStyle = css(VALE.woodShade);
  c.fill();
  c.beginPath();
  c.arc(88, 148, 17, 0, Math.PI * 2);
  c.fillStyle = "rgba(90, 54, 14, 0.45)";
  c.fill();
  c.beginPath();
  c.arc(90, 146, 28, Math.PI * 0.95, Math.PI * 1.32);
  c.lineWidth = pen(8);
  c.strokeStyle = "rgba(255, 250, 226, 0.85)";
  c.stroke();
}
