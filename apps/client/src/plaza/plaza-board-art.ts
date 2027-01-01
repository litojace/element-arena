/*
 * What holds the Plaza's map board up: its two posts, the frame and the
 * little roof. The scene draws the map, its icons, the pin and the sign's
 * words on it (plaza-scene.ts mapBoard), so this stays one picture in every
 * language; a painted "map-board" (plaza-painted.ts) takes its place.
 */
import { GFX } from "../hub-art/gfx";

/** The board's box and its foot in it (px). */
export const BOARD_BOX = { w: 168, h: 190, ax: 84, ay: 182 } as const;

export const boardFrame = () =>
  GFX.memo("map-board", () =>
    GFX.sprite(
      BOARD_BOX.w,
      BOARD_BOX.h,
      BOARD_BOX.ax,
      BOARD_BOX.ay,
      (g: CanvasRenderingContext2D) => {
        for (const x of [-66, 58]) {
          const pg = g.createLinearGradient(x, 0, x + 8, 0);
          pg.addColorStop(0, "#8a5a30");
          pg.addColorStop(1, "#5a3a1e");
          g.fillStyle = pg;
          g.beginPath();
          g.roundRect(x, -150, 8, 150, 3);
          g.fill();
        }
        g.fillStyle = "rgba(0,0,0,.3)";
        g.beginPath();
        g.roundRect(-72, -138, 148, 102, 8);
        g.fill();
        const fg = g.createLinearGradient(0, -142, 0, -40);
        fg.addColorStop(0, "#c98d52");
        fg.addColorStop(1, "#8f5a2c");
        g.fillStyle = fg;
        g.beginPath();
        g.roundRect(-74, -142, 148, 102, 8);
        g.fill();
        g.strokeStyle = "#4e2c12";
        g.lineWidth = 2.5;
        g.stroke();
        // The roof.
        g.beginPath();
        g.moveTo(-86, -140);
        g.lineTo(0, -170);
        g.lineTo(86, -140);
        g.closePath();
        const rg = g.createLinearGradient(0, -170, 0, -140);
        rg.addColorStop(0, "#4fb3a8");
        rg.addColorStop(1, "#1f6b6a");
        g.fillStyle = rg;
        g.fill();
        g.strokeStyle = "#143f40";
        g.lineWidth = 2;
        g.stroke();
      },
    ),
  );
