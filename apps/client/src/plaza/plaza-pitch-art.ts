/*
 * What the game draws of the Orb Ball pitch: the words on its ad strips, its
 * scoreboard (baked, and painted again only when the score changes) and its
 * floodlights. The pitch itself is part of the modeled ground
 * (scripts/plaza-blender/plaza/pitch.py).
 */
import { GFX, type Sprite } from "../hub-art/gfx";
import { t } from "../i18n";
import { canvasDisplay } from "../canvas-fonts";

const BLUE = "#5ab0ff",
  RED = "#ff5d6c";

/** The pitch's box (PLAZA_PITCH). */
type PitchBox = {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  gy0: number;
  gy1: number;
};
/**
 * The ad strips along both sidelines: where each lies (its left edge, its
 * middle line and width), its colours and its words. Their paint is baked
 * into the ground picture; the words are drawn over it in the player's
 * language (paintPitchWords). Volt Boba is the truck's name: the same in
 * every language.
 */
export function pitchAds(P: PitchBox) {
  const ADS = [
    ["plaza.sign.orbBall", "#2a1f4c", "#ffd65b"],
    ["VOLT BOBA", "#ff6f9a", "#ffffff"],
    ["plaza.sign.plazaCup", "#1f6b5a", "#b8f0dc"],
    ["plaza.sign.dash", "#ffd65b", "#3a2406"],
  ] as const;
  const W = P.x1 - P.x0,
    n = 6,
    aw = (W - 120) / n;
  const out: {
    x: number;
    y: number;
    w: number;
    key: string;
    bg: string;
    fg: string;
  }[] = [];
  for (const [y, flip] of [
    [P.y0 - 13, 0],
    [P.y1 + 13, 1],
  ])
    for (let k = 0; k < n; k++) {
      // (None behind the scoreboard's legs, mid north side.)
      if (!flip && (k === 2 || k === 3)) continue;
      const [key, bg, fg] = ADS[(k + flip * 2) % ADS.length];
      out.push({ x: P.x0 + 64 + k * aw, y, w: aw - 8, key, bg, fg });
    }
  return out;
}
/** The ad strips' words, over the painted ground (world px). */
export function paintPitchWords(g: CanvasRenderingContext2D, P: PitchBox) {
  g.font = `400 13px ${canvasDisplay()}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const { x, y, w, key, fg } of pitchAds(P)) {
    g.fillStyle = fg;
    g.fillText(
      key.startsWith("plaza.") ? t(key as "plaza.sign.dash") : key,
      x + w / 2,
      y + 0.5,
      w - 6,
    );
  }
  g.textBaseline = "alphabetic";
}

/**
 * What holds the score up: legs, a cabinet, its glass and bulbs. One picture
 * in every language; a painted "scoreboard" takes its place.
 */
const scoreboardFrame = () =>
  GFX.memo("scoreboard", () =>
    GFX.sprite(260, 162, 130, 152, (g: CanvasRenderingContext2D) => {
      // Legs.
      for (const lx of [-70, 62]) {
        const lg = g.createLinearGradient(lx, 0, lx + 8, 0);
        lg.addColorStop(0, "#5a6280");
        lg.addColorStop(1, "#262a3a");
        g.fillStyle = lg;
        g.fillRect(lx, -50, 8, 50);
        g.fillStyle = "#1c2030";
        g.beginPath();
        g.roundRect(lx - 5, -4, 18, 5, 2);
        g.fill();
      }
      // Frame and panel.
      const fr = g.createLinearGradient(0, -136, 0, -44);
      fr.addColorStop(0, "#5a6280");
      fr.addColorStop(0.5, "#2f3550");
      fr.addColorStop(1, "#1f2438");
      g.fillStyle = fr;
      g.beginPath();
      g.roundRect(-124, -136, 248, 92, 10);
      g.fill();
      g.fillStyle = "#0b1022";
      g.beginPath();
      g.roundRect(-116, -110, 232, 60, 6);
      g.fill();
      // Gold header.
      const hb = g.createLinearGradient(0, -132, 0, -112);
      hb.addColorStop(0, "#ffe58a");
      hb.addColorStop(1, "#e0a020");
      g.fillStyle = hb;
      g.beginPath();
      g.roundRect(-116, -132, 232, 20, 5);
      g.fill();
      // A soft glow of each side's color behind its score.
      for (const [x, c] of [
        [-56, BLUE],
        [56, RED],
      ] as const) {
        g.fillStyle = GFX.rgba(c, 0.16);
        g.beginPath();
        g.roundRect(x - 40, -104, 80, 48, 5);
        g.fill();
      }
      // Bulbs along the bottom of the frame, and the screen's sheen.
      for (let x = -108; x <= 108; x += 18) {
        g.fillStyle = "#15102a";
        g.beginPath();
        g.arc(x, -47, 2.6, 0, 7);
        g.fill();
        g.fillStyle = "#fff4c2";
        g.beginPath();
        g.arc(x, -47, 1.7, 0, 7);
        g.fill();
      }
      g.fillStyle = "rgba(255,255,255,.07)";
      g.beginPath();
      g.moveTo(-116, -110);
      g.lineTo(-40, -110);
      g.lineTo(-90, -50);
      g.lineTo(-116, -50);
      g.closePath();
      g.fill();
      for (const [bx, by] of [
        [-118, -130],
        [118, -130],
        [-118, -50],
        [118, -50],
      ]) {
        g.fillStyle = "#8a92b0";
        g.beginPath();
        g.arc(bx, by, 1.8, 0, 7);
        g.fill();
      }
    }),
  );

/**
 * The scoreboard over the pitch's north side: a steel frame on two legs,
 * a header lit in gold, a dark panel with the score in the teams' colours
 * and a row of bulbs. Painted again only when the score changes (it was
 * drawn with fonts every frame). Anchored at its feet's middle.
 */
let sbKey: string | null = null,
  sbPic: Sprite | null = null;
export function scoreboardArt(a: number, b: number) {
  const key = `${a}:${b}:${typeof document !== "undefined" ? document.fonts?.status : ""}`;
  if (sbPic && key === sbKey) return sbPic;
  sbKey = key;
  sbPic = GFX.sprite(260, 162, 130, 152, (g: CanvasRenderingContext2D) => {
    GFX.blit(g, scoreboardFrame(), 0, 0);
    g.fillStyle = "#3a2406";
    g.font = `400 14px ${canvasDisplay()}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(t("plaza.sign.orbBall"), 0, -121.5, 200);
    // The score, each side's in its color.
    for (const [x, c, v] of [
      [-56, BLUE, a],
      [56, RED, b],
    ] as const) {
      g.fillStyle = c;
      g.font = `400 40px ${canvasDisplay()}`;
      g.fillText(String(v), x, -78);
    }
    g.fillStyle = "#ffffff";
    g.font = `400 30px ${canvasDisplay()}`;
    g.fillText(":", 0, -80);
  });
  return sbPic;
}

/**
 * A floodlight mast, baked (lit and unlit): a tapering steel mast with
 * bracing, a ladder, a platform and a head of six lamps in a frame, lit
 * on its left. Anchored at its foot; the head's middle is 240 px up.
 */
export function floodMast(lit: boolean) {
  return GFX.memo(`flood-mast:${lit}`, () =>
    GFX.sprite(76, 268, 38, 262, (g: CanvasRenderingContext2D) => {
      // Base plate.
      g.fillStyle = "#1c2030";
      g.beginPath();
      g.roundRect(-12, -5, 24, 7, 2);
      g.fill();
      // The mast: tapering, lit on its left.
      const mg = g.createLinearGradient(-6, 0, 6, 0);
      mg.addColorStop(0, "#7a84a4");
      mg.addColorStop(0.4, "#4a5068");
      mg.addColorStop(1, "#262a3a");
      g.fillStyle = mg;
      g.beginPath();
      g.moveTo(-7, -2);
      g.lineTo(-3.5, -226);
      g.lineTo(3.5, -226);
      g.lineTo(7, -2);
      g.closePath();
      g.fill();
      // Ladder rungs up its side.
      g.strokeStyle = "rgba(20,24,36,.6)";
      g.lineWidth = 0.8;
      for (let y = -12; y > -220; y -= 8) {
        g.beginPath();
        g.moveTo(-4, y);
        g.lineTo(4, y);
        g.stroke();
      }
      // The platform under the head.
      g.fillStyle = "#2c3142";
      g.fillRect(-20, -228, 40, 4);
      g.strokeStyle = "#3a3f52";
      g.lineWidth = 1;
      g.beginPath();
      for (let x = -18; x <= 18; x += 6) {
        g.moveTo(x, -228);
        g.lineTo(x, -234);
      }
      g.moveTo(-20, -234);
      g.lineTo(20, -234);
      g.stroke();
      // The head: a frame of six lamps, tilted toward the pitch a touch.
      g.fillStyle = "#1c2030";
      g.beginPath();
      g.roundRect(-30, -262, 60, 30, 4);
      g.fill();
      g.strokeStyle = "#4a5068";
      g.lineWidth = 1.2;
      g.stroke();
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 3; c++) {
          const lx = -25 + c * 17,
            ly = -258 + r * 13;
          g.fillStyle = "#0d1020";
          g.beginPath();
          g.roundRect(lx, ly, 15, 11, 2);
          g.fill();
          if (lit) {
            const lg = g.createRadialGradient(
              lx + 6,
              ly + 4,
              1,
              lx + 7.5,
              ly + 5.5,
              9,
            );
            lg.addColorStop(0, "#ffffff");
            lg.addColorStop(0.6, "#fff8d8");
            lg.addColorStop(1, "#ffe08a");
            g.fillStyle = lg;
          } else {
            const lg = g.createLinearGradient(lx, ly, lx + 15, ly + 11);
            lg.addColorStop(0, "#e6ebf4");
            lg.addColorStop(1, "#9aa3b8");
            g.fillStyle = lg;
          }
          g.beginPath();
          g.roundRect(lx + 1.5, ly + 1.5, 12, 8, 1.5);
          g.fill();
          g.fillStyle = "rgba(255,255,255,.6)";
          g.fillRect(lx + 3, ly + 2.5, 4, 1.4);
        }
    }),
  );
}
