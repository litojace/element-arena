/*
 * What holds the Plaza's live signs up: the TOP DASH board's cabinet on its
 * two legs, the lap gantry with its empty sign. One picture each in every
 * language, by its key (docs/modeled-plaza.md); drawn here when that picture
 * didn't load. The scene writes the words, rows and times on them.
 */
import { GFX } from "../hub-art/gfx";

/** The TOP DASH board without its words, anchored between its feet. */
export const leaderboardFrame = () =>
  GFX.memo("leaderboard", () =>
    GFX.sprite(206, 278, 103, 266, (g: CanvasRenderingContext2D) => {
      // Stone footings, a cross brace between the legs, then the legs.
      for (const lx of [-66, 58]) {
        g.fillStyle = "#8f8a80";
        g.beginPath();
        g.roundRect(lx - 9, -9, 26, 11, 3);
        g.fill();
        g.fillStyle = "#b8b2a6";
        g.fillRect(lx - 7, -8, 22, 2);
      }
      g.strokeStyle = "#2a2f42";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-62, -86);
      g.lineTo(62, -30);
      g.moveTo(62, -86);
      g.lineTo(-62, -30);
      g.stroke();
      for (const lx of [-66, 58]) {
        const lg = g.createLinearGradient(lx, 0, lx + 8, 0);
        lg.addColorStop(0, "#4a5068");
        lg.addColorStop(1, "#262a3a");
        g.fillStyle = lg;
        g.fillRect(lx, -110, 8, 110);
        g.fillStyle = "#1c2030";
        g.beginPath();
        g.roundRect(lx - 6, -6, 20, 7, 2);
        g.fill();
      }
      // The cabinet: a bevelled steel frame round a navy screen.
      g.fillStyle = "rgba(0,0,0,.3)";
      g.beginPath();
      g.roundRect(-92, -246, 190, 146, 10);
      g.fill();
      const fr = g.createLinearGradient(0, -250, 0, -100);
      fr.addColorStop(0, "#5a6280");
      fr.addColorStop(0.5, "#2f3550");
      fr.addColorStop(1, "#1f2438");
      g.fillStyle = fr;
      g.beginPath();
      g.roundRect(-94, -250, 188, 146, 10);
      g.fill();
      g.fillStyle = "#0d1226";
      g.beginPath();
      g.roundRect(-86, -242, 172, 130, 6);
      g.fill();
      for (const [bx, by] of [
        [-88, -244],
        [88, -244],
        [-88, -110],
        [88, -110],
      ]) {
        g.fillStyle = "#8a92b0";
        g.beginPath();
        g.arc(bx, by, 2, 0, 7);
        g.fill();
      }
      // Gold header band with the trophy.
      const hb = g.createLinearGradient(0, -240, 0, -214);
      hb.addColorStop(0, "#ffe58a");
      hb.addColorStop(1, "#e0a020");
      g.fillStyle = hb;
      g.beginPath();
      g.roundRect(-84, -240, 168, 26, 5);
      g.fill();
      // Bulbs round the cabinet's frame, a glint on the glass, and a
      // little gold plate under the screen.
      for (let bx = -86; bx <= 86; bx += 14)
        for (const by of [-247, -107]) {
          g.fillStyle = "#15102a";
          g.beginPath();
          g.arc(bx, by, 2.4, 0, 7);
          g.fill();
          g.fillStyle = "#fff4c2";
          g.beginPath();
          g.arc(bx, by, 1.5, 0, 7);
          g.fill();
        }
      g.fillStyle = "rgba(255,255,255,.06)";
      g.beginPath();
      g.moveTo(-86, -212);
      g.lineTo(-20, -212);
      g.lineTo(-70, -112);
      g.lineTo(-86, -112);
      g.closePath();
      g.fill();
    }),
  );

/**
 * The lap gantry, `deep` px between its posts, anchored at the far one's
 * foot: its posts, its beam seen from above, its sign over the middle.
 */
export const gantryFrame = (deep: number) =>
  GFX.memo("gantry", () =>
    GFX.sprite(208, 314, 104, 176, (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#2a2f42";
      g.fillRect(-6, -150, 12, 152);
      g.fillStyle = "#11131d";
      g.fillRect(-10, -170, 20, deep + 1);
      g.fillStyle = "#2a2f42";
      g.fillRect(-6, deep - 150, 12, 152);
      g.translate(0, deep / 2 - 160);
      g.fillStyle = "#0b0d16";
      g.fillRect(-96, -26, 192, 52);
      g.fillStyle = "#1c2448";
      g.fillRect(-90, -20, 180, 40);
    }),
  );
