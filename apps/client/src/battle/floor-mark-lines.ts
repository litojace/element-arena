import type Phaser from "phaser";
import { battleCurves } from "../battle-curves";
import type { Mark } from "./floor-marks";

const TAU = Math.PI * 2,
  hash = (n: number) => {
    const x = Math.sin(n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

/** The marks skills leave on the floor, drawn anew each frame. */
export class FloorMarkLines {
  private readonly g: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, depth: number) {
    this.g = battleCurves(scene.add.graphics()).setDepth(depth);
  }
  begin() {
    this.g.clear();
  }
  mark(m: Mark, k: number, a: number) {
    const g = this.g;
    if (m.kind === "scorch") {
      g.fillStyle(0x0b0a12, 0.32 * a).fillEllipse(
        m.x,
        m.y,
        m.r * 2,
        m.r * 1.55,
      );
      g.fillStyle(0x0b0a12, 0.25 * a).fillEllipse(m.x, m.y, m.r * 1.3, m.r);
      // Still-hot rim fades first.
      g.lineStyle(2, m.color, 0.55 * a * Math.max(0, 1 - k * 3)).strokeEllipse(
        m.x,
        m.y,
        m.r * 1.6,
        m.r * 1.24,
      );
    }
    if (m.kind === "scorch" || m.kind === "crack") {
      g.lineStyle(2, 0x0b0a12, 0.45 * a);
      for (let j = 0; j < 7; j++) {
        const ang = m.seed + j * (TAU / 7) + hash(m.seed + j) * 0.5;
        let px = m.x,
          py = m.y;
        for (let s = 1; s <= 3; s++) {
          const rr = (m.r * s) / 3,
            jit = (hash(m.seed + j * 7 + s) - 0.5) * 0.6;
          const nx = m.x + Math.cos(ang + jit) * rr,
            ny = m.y + Math.sin(ang + jit) * rr * 0.78;
          g.lineBetween(px, py, nx, ny);
          px = nx;
          py = ny;
        }
      }
    }
    if (m.kind === "wet")
      g.fillStyle(m.color, 0.18 * a).fillEllipse(m.x, m.y, m.r * 2, m.r * 1.5);
    if (m.kind === "molten") {
      // Lava that glows orange, crusts over and cools to dark rock.
      const hot = Math.max(0, 1 - k * 1.6);
      g.fillStyle(0x2a1610, 0.45 * a).fillEllipse(m.x, m.y, m.r * 2, m.r * 1.6);
      g.fillStyle(0xff7a2a, 0.75 * hot).fillEllipse(
        m.x,
        m.y,
        m.r * 1.6,
        m.r * 1.25,
      );
      g.fillStyle(0xffd27a, 0.7 * hot * hot).fillEllipse(
        m.x,
        m.y,
        m.r * 0.9,
        m.r * 0.7,
      );
      g.lineStyle(2, 0x2a1610, 0.6 * a);
      for (let j = 0; j < 5; j++) {
        const ang = m.seed + j * 1.3;
        g.lineBetween(
          m.x + Math.cos(ang) * m.r * 0.2,
          m.y + Math.sin(ang) * m.r * 0.16,
          m.x + Math.cos(ang + 0.5) * m.r * 0.75,
          m.y + Math.sin(ang + 0.5) * m.r * 0.6,
        );
      }
    }
    if (m.kind === "glyph")
      g.lineStyle(2, m.color, 0.4 * a).strokeEllipse(
        m.x,
        m.y,
        m.r * 2,
        m.r * 1.6,
      );
  }
  end() {}
  destroy() {
    this.g.destroy();
  }
}
