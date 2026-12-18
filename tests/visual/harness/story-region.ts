// MOCK ONLY (story design, never merged): one corner of chapter 1's region,
// Pillarfoot's square in Stonewool Vale. Drawn with what the Plaza draws
// with: its art kit (hub-art/gfx.ts: houses, pines, rocks, lamps, bench),
// its ground art (plaza-ground-art.ts: cobbles, grit, tufts), champions
// from the game's rig (story-rigs.ts) at the Plaza's size, residents from
// the pets' painter (pets/pet-paint.ts) in looks the Shop sells. The HUD is
// the Plaza's own, with the story's pieces added in Poster's tokens.
import { GFX } from "../../../apps/client/src/hub-art/gfx";
import {
  grit,
  pathCobble,
  tuft,
} from "../../../apps/client/src/plaza/plaza-ground-art";
import { paintPet } from "../../../apps/client/src/pets/pet-paint";
import { PET_SKINS } from "../../../packages/shared/src/pets";
import { canvasBody } from "../../../apps/client/src/canvas-fonts";
import { renderPoses } from "./story-rigs";

const TEXT = {
  en: {
    back: "World",
    kicker: "Chapter 1 · Earth",
    region: "Stonewool Vale",
    quest: "Don't Wake the Mountain",
    step: "Talk to Mayor Plod",
    talk: "Talk",
    mayor: "Mayor Plod",
    line: "Loud things bring the rocks down. Tussle quietly, please.",
    soup: "STONE SOUP",
    you: "tester",
  },
  vi: {
    back: "Thế giới",
    kicker: "Chương 1 · Đất",
    region: "Thung Lũng Len Đá",
    quest: "Đừng Đánh Thức Ngọn Núi",
    step: "Nói chuyện với Thị trưởng Plod",
    talk: "Nói chuyện",
    mayor: "Thị trưởng Plod",
    line: "Ồn ào là đá lở đó. Vờn nhè nhẹ thôi nha.",
    soup: "SÚP ĐÁ",
    you: "tester",
  },
} as const;

const CSS = `
:root[data-ui="poster"] .sr-scene { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
:root[data-ui="poster"] .sr-hud { position: fixed; inset: 0; z-index: 60; pointer-events: none; font-family: var(--font-body); }
:root[data-ui="poster"] .sr-top {
  position: absolute; left: calc(var(--safe-left, 0px) + 14px); top: max(10px, var(--safe-top, 0px));
  display: flex; align-items: stretch; gap: 8px;
}
:root[data-ui="poster"] .sr-back {
  min-width: 44px; min-height: 44px; padding: 0 14px; border: 0;
  background: var(--hot-fill); color: #fff; box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
  font: 400 15px / 1.2 var(--font-display); letter-spacing: 0.05em; text-transform: uppercase;
  display: inline-flex; align-items: center; gap: 6px;
}
:root[data-ui="poster"] .sr-back::before {
  content: ""; width: 9px; height: 14px; background: currentColor; clip-path: var(--bare-chevron);
}
:root[data-ui="poster"] .sr-plate {
  display: grid; align-content: center; gap: 2px; padding: 4px 12px 5px;
  background: var(--ink); color: var(--paper); box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
}
:root[data-ui="poster"] .sr-plate small {
  justify-self: start; padding: 3px 6px 1px; background: var(--el-earth); color: var(--ink);
  font: 400 10px / 1.4 var(--font-display); letter-spacing: 0.08em; text-transform: uppercase;
}
:root[data-ui="poster"] .sr-plate b {
  padding-top: 0.2em;
  font: 400 17px / 1.15 var(--font-display); letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap;
}
:root[data-ui="poster"] .sr-stars {
  display: inline-flex; align-items: center; gap: 6px; padding: 0 12px;
  background: var(--ink); color: var(--gold); box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
  font: 800 14px / 1 var(--font-body); font-variant-numeric: tabular-nums;
}
:root[data-ui="poster"] .sr-stars i {
  width: 15px; height: 15px; background: var(--gold);
  clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
}
:root[data-ui="poster"] .sr-quest {
  position: absolute; left: calc(var(--safe-left, 0px) + 14px); top: calc(max(10px, var(--safe-top, 0px)) + 56px);
  display: grid; gap: 2px; padding: 6px 12px 7px; max-width: 240px;
  background: var(--ink); color: var(--paper); border-left: 5px solid var(--gold);
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
}
:root[data-ui="poster"] .sr-quest b { padding-top: 0.15em; font: 400 13px / 1.25 var(--font-display); letter-spacing: 0.04em; text-transform: uppercase; }
:root[data-ui="poster"] .sr-quest span { font: 700 12px / 1.3 var(--font-body); color: var(--head-dim); }
:root[data-ui="poster"] .sr-bubble {
  position: absolute; max-width: 250px; padding: 7px 10px 8px; transform: translate(-50%, -100%);
  background: var(--paper); color: var(--ink); border: 3px solid var(--ink);
  font: 700 13px / 1.3 var(--font-body);
}
:root[data-ui="poster"] .sr-bubble::before, :root[data-ui="poster"] .sr-bubble::after {
  content: ""; position: absolute; left: 50%; width: 0; height: 0; border-style: solid; border-color: transparent;
}
:root[data-ui="poster"] .sr-bubble::before { bottom: -14px; margin-left: -12px; border-width: 14px 12px 0 12px; border-top-color: var(--ink); }
:root[data-ui="poster"] .sr-bubble::after { bottom: -8px; margin-left: -8px; border-width: 9px 8px 0 8px; border-top-color: var(--paper); }
:root[data-ui="poster"] .sr-who {
  position: absolute; left: -3px; top: -19px; padding: 2px 7px 1px;
  background: var(--el-earth); color: var(--ink); border: 3px solid var(--ink);
  font: 400 11px / 1.3 var(--font-display); letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap;
}
:root[data-ui="poster"] .sr-talk {
  position: absolute; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px;
  background: var(--ink); color: var(--paper); border-left: 5px solid var(--gold);
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
  font: 400 15px / 1.2 var(--font-display); letter-spacing: 0.05em;
}
`;

type G = CanvasRenderingContext2D;
const seeded = (s: number) => () =>
  (s = (s * 16807) % 2147483647) / 2147483647;

/** The Humming Pillar: a fluted column on a plinth, cracked, an amber plug in the crack. */
const pillar = () =>
  GFX.sprite(90, 170, 45, 158, (g: G) => {
    g.strokeStyle = "#4a3a2a";
    g.lineWidth = 2;
    const stone = (x0: number, x1: number) => {
      const s = g.createLinearGradient(x0, 0, x1, 0);
      s.addColorStop(0, "#f3e6cc");
      s.addColorStop(0.45, "#dcc9a6");
      s.addColorStop(1, "#9c8463");
      return s;
    };
    // Plinth.
    g.fillStyle = stone(-34, 34);
    g.beginPath();
    g.roundRect(-34, -16, 68, 18, 3);
    g.fill();
    g.stroke();
    g.beginPath();
    g.roundRect(-27, -28, 54, 14, 3);
    g.fill();
    g.stroke();
    // Shaft, its top broken off at a slant.
    g.fillStyle = stone(-19, 19);
    g.beginPath();
    g.moveTo(-19, -28);
    g.lineTo(-17, -132);
    g.lineTo(-6, -142);
    g.lineTo(4, -134);
    g.lineTo(17, -146);
    g.lineTo(19, -28);
    g.closePath();
    g.fill();
    g.stroke();
    // Flutes.
    g.strokeStyle = "rgba(90,70,45,.45)";
    g.lineWidth = 1.4;
    for (const x of [-11, -4, 4, 11]) {
      g.beginPath();
      g.moveTo(x, -34);
      g.lineTo(x * 0.95, -126);
      g.stroke();
    }
    // The crack, and the amber that mends it.
    g.strokeStyle = "#4a3a2a";
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-17, -96);
    g.lineTo(-6, -88);
    g.lineTo(-9, -76);
    g.lineTo(3, -66);
    g.lineTo(1, -54);
    g.stroke();
    g.fillStyle = "#f2a93b";
    g.strokeStyle = "#7a4a14";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-9, -84);
    g.lineTo(-2, -80);
    g.lineTo(-5, -72);
    g.lineTo(-11, -76);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(255,240,190,.9)";
    g.fillRect(-8, -81, 2.4, 2.4);
  });
/** Amber: three faceted shards, as the Coliseum's art has outside its walls. */
const amber = (k = 1) =>
  GFX.sprite(60 * k, 60 * k, 30 * k, 52 * k, (g: G) => {
    g.scale(k, k);
    g.lineWidth = 1.8;
    g.strokeStyle = "#7a4a14";
    const shard = (pts: number[][], light: string, dark: string) => {
      const f = g.createLinearGradient(-14, -40, 14, 0);
      f.addColorStop(0, light);
      f.addColorStop(1, dark);
      g.fillStyle = f;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
      g.stroke();
    };
    shard([[-16, 0], [-20, -18], [-12, -28], [-5, -14], [-6, 0]], "#ffd98a", "#e08a1e");
    shard([[-6, 0], [-8, -30], [1, -44], [9, -30], [7, 0]], "#ffe7a8", "#f2a93b");
    shard([[7, 0], [8, -16], [16, -24], [21, -10], [18, 0]], "#ffd98a", "#d97a12");
    g.fillStyle = "rgba(255,255,255,.75)";
    g.fillRect(-1, -36, 2.2, 9);
  });
/** The notice board (the quest log): a plank board on two posts, papers pinned. */
const board = () =>
  GFX.sprite(96, 96, 48, 90, (g: G) => {
    g.strokeStyle = "#4e321c";
    g.lineWidth = 2;
    g.fillStyle = "#b9803f";
    for (const x of [-34, 28]) {
      g.beginPath();
      g.roundRect(x, -76, 7, 78, 2);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#d39a58";
    g.beginPath();
    g.roundRect(-42, -82, 84, 50, 4);
    g.fill();
    g.stroke();
    const papers: [number, number, number, string][] = [
      [-34, -76, -0.06, "#fffbe6"],
      [-10, -78, 0.05, "#ffe9a8"],
      [14, -75, -0.03, "#fffbe6"],
    ];
    for (const [x, y, r, c] of papers) {
      g.save();
      g.translate(x + 10, y + 16);
      g.rotate(r);
      g.fillStyle = c;
      g.strokeStyle = "rgba(60,40,20,.6)";
      g.lineWidth = 1;
      g.fillRect(-10, -14, 20, 28);
      g.strokeRect(-10, -14, 20, 28);
      g.fillStyle = "rgba(60,40,20,.55)";
      for (let i = 0; i < 4; i++) g.fillRect(-7, -9 + i * 5, 14 - (i % 2) * 4, 1.4);
      g.fillStyle = "#e0143a";
      g.beginPath();
      g.arc(0, -12, 1.8, 0, 7);
      g.fill();
      g.restore();
    }
  });

function ground(g: G, W: number, H: number) {
  const rnd = seeded(4242);
  // Dry valley floor: warm sand, darker toward the cliffs' side.
  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#d9b98a");
  base.addColorStop(0.45, "#e6cb9c");
  base.addColorStop(1, "#dcbd8b");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  // Soft patches of darker earth and of pale grass.
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W,
      y = rnd() * H,
      r = 40 + rnd() * 90;
    g.fillStyle = rnd() < 0.55 ? "rgba(170,120,70,.10)" : "rgba(190,200,120,.13)";
    g.beginPath();
    g.ellipse(x, y, r, r * 0.45, 0, 0, 7);
    g.fill();
  }
  grit(g, rnd, 0, 0, W, H, () => true, 2600);
  // The square, and the road west and east of it, in the Plaza's cobbles.
  const inSquare = (x: number, y: number) =>
    ((x - 520) / 255) ** 2 + ((y - 372) / 92) ** 2 < 1;
  const inRoad = (x: number, y: number) =>
    Math.abs(y - (352 + Math.sin(x / 140) * 8)) < 30;
  // The road north-east, to the Old Columns: shut by a rockfall.
  const [ax, ay, bx, by] = [690, 340, 905, 205];
  const toBranch = (x: number, y: number) => {
    const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return Math.hypot(x - (ax + k * (bx - ax)), y - (ay + k * (by - ay)));
  };
  const paved = (x: number, y: number) =>
    inSquare(x, y) || (inRoad(x, y) && x < 760) || toBranch(x, y) < 30;
  g.fillStyle = "rgba(150,118,78,.55)";
  g.beginPath();
  g.ellipse(520, 372, 262, 98, 0, 0, 7);
  g.fill();
  for (let x = -20; x < 762; x += 6) {
    const y = 352 + Math.sin(x / 140) * 8;
    g.fillRect(x, y - 35, 7, 70);
  }
  g.save();
  g.strokeStyle = g.fillStyle;
  g.lineWidth = 70;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx, by);
  g.stroke();
  g.restore();
  for (let y = 170; y < 460; y += 15)
    for (let x = -10 + ((y / 15) % 2) * 11; x < W + 10; x += 22) {
      const px = x + (rnd() - 0.5) * 3,
        py = y + (rnd() - 0.5) * 2;
      if (paved(px, py)) pathCobble(g, rnd, px, py);
      else rnd();
    }
  // Dry grass at the paving's edge and scattered about.
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W,
      y = 150 + rnd() * (H - 150);
    if (!paved(x, y)) tuft(g, rnd, x, y, 0.8 + rnd() * 0.5);
  }
}

export async function showRegion(lang: "en" | "vi") {
  const t = TEXT[lang];
  const plaza = document.getElementById("pz-cv") as HTMLCanvasElement;
  const cssW = window.innerWidth,
    cssH = window.innerHeight;
  const zoom = 0.8,
    dpr = 2,
    W = cssW / zoom,
    H = cssH / zoom;
  const [you, wombolder, terradon] = await Promise.all(
    (
      await renderPoses(
        [
          { id: "voltkit", move: "idle", t: 0.3 },
          { id: "wombolder", move: "victory", t: 1.0 },
          { id: "terradon", move: "idle", t: 0.3 },
        ],
        3,
      )
    ).map(
      (u) =>
        new Promise<HTMLImageElement>((ok) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.src = u;
        }),
    ),
  );
  const trim = (src: HTMLCanvasElement) => {
    const d = src.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, src.width, src.height).data;
    let x0 = src.width, y0 = src.height, x1 = 0, y1 = 0;
    for (let y = 0; y < src.height; y++)
      for (let x = 0; x < src.width; x++)
        if (d[(y * src.width + x) * 4 + 3] > 8) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    const out = document.createElement("canvas");
    out.width = x1 - x0 + 1;
    out.height = y1 - y0 + 1;
    out.getContext("2d")!.drawImage(src, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  };
  const pet = async (name: string) =>
    trim((await paintPet(PET_SKINS.find((s) => s.name === name)!, "front", 4.8))!);
  const [mayor, cook, acorn] = await Promise.all(
    ["Gentleman", "Cinnamon", "Acorn Scout"].map(pet),
  );
  await document.fonts.ready;

  const c = document.createElement("canvas");
  c.className = "sr-scene";
  c.width = Math.round(cssW * dpr);
  c.height = Math.round(cssH * dpr);
  const g = c.getContext("2d")!;
  g.scale(zoom * dpr, zoom * dpr);
  ground(g, W, H);

  const HK = 1.25;
  const house = (o: object) => GFX.house({ sd: 1, ...o } as never);
  const figure = (img: CanvasImageSource, x: number, y: number, h: number, sh = 22) => {
    const iw = (img as HTMLImageElement).width,
      ih = (img as HTMLImageElement).height;
    const w = (iw / ih) * h;
    GFX.shadow(g, x, y, sh, sh * 0.32);
    g.drawImage(img, x - w / 2, y - h + 4, w, h);
  };
  const name = (text: string, x: number, y: number, own = false) => {
    g.font = `800 13px ${canvasBody()}`;
    g.textAlign = "center";
    g.lineJoin = "round";
    g.lineWidth = 3.5;
    g.strokeStyle = "#1c1630";
    g.strokeText(text, x, y);
    g.fillStyle = own ? "#ffd65b" : "#fffbe6";
    g.fillText(text, x, y);
  };
  const pines = [GFX.tree("pine", 3), GFX.tree("pine", 5, 1.15), GFX.tree("pine", 8), GFX.tree("pine", 11, 0.9)];
  const soup = house({ w: 150, wall: "#eadcc0", roof: "#7c6a5c", shutters: "#c8955a", sign: { t: t.soup, bg: "#7a4a2a", fg: "#ffe9a8" }, sd: 2 });
  const mason = house({ w: 140, wall: "#dcc9a6", roof: "#9a5b3c", shutters: "#f4ead5", windows: 1, sd: 4 });
  type D = { y: number; draw: () => void };
  const list: D[] = [
    { y: 200, draw: () => GFX.drawTree(g, pines[0], 50, 200, 0) },
    { y: 150, draw: () => GFX.drawTree(g, pines[2], 1005, 150, 0) },
    { y: 118, draw: () => GFX.drawTree(g, pines[3], 935, 118, 0) },
    { y: 338, draw: () => GFX.drawTree(g, pines[1], 36, 338, 0) },
    { y: 288, draw: () => { GFX.shadow(g, 268 + 30, 292, 130, 26); GFX.blit(g, soup, 268, 288, HK); } },
    { y: 200, draw: () => { GFX.shadow(g, 600 + 30, 204, 120, 24); GFX.blit(g, mason, 600, 200, HK); } },
    { y: 352, draw: () => { GFX.shadow(g, 152, 352, 40, 9); GFX.blit(g, board(), 150, 354); } },
    { y: 326, draw: () => { GFX.shadow(g, 714, 326, 44, 12); GFX.blit(g, pillar(), 710, 328); } },
    // The rockfall across the road north-east.
    { y: 203, draw: () => GFX.blit(g, GFX.rock(21, 92), 838, 205) },
    { y: 226, draw: () => GFX.blit(g, GFX.rock(14, 110), 902, 228) },
    { y: 240, draw: () => GFX.blit(g, GFX.rock(9, 70), 808, 242) },
    { y: 258, draw: () => GFX.blit(g, GFX.rock(33, 60), 868, 260) },
    { y: 250, draw: () => GFX.blit(g, GFX.rock(5, 56), 948, 252) },
    // Loose rocks and amber.
    { y: 428, draw: () => GFX.blit(g, GFX.rock(12, 52), 118, 430) },
    { y: 462, draw: () => GFX.blit(g, GFX.rock(17, 40), 470, 464) },
    { y: 186, draw: () => { GFX.shadow(g, 772, 186, 24, 7); GFX.blit(g, amber(1.1), 770, 188); } },
    { y: 446, draw: () => { GFX.shadow(g, 212, 446, 12, 4); GFX.blit(g, amber(0.5), 210, 448); } },
    // Who is here.
    { y: 334, draw: () => figure(cook, 352, 334, 50, 18) },
    { y: 318, draw: () => figure(mayor, 500, 318, 46, 22) },
    { y: 372, draw: () => figure(acorn, 792, 372, 46, 16) },
    { y: 418, draw: () => { figure(wombolder, 285, 418, 84, 26); name("Wombolder", 285, 326); } },
    { y: 458, draw: () => { figure(terradon, 588, 458, 84, 26); name("Terradon", 588, 372); } },
    {
      y: 432,
      draw: () => {
        g.strokeStyle = "#ffd65b";
        g.lineWidth = 2.5;
        g.beginPath();
        g.ellipse(395, 432, 30, 10, 0, 0, 7);
        g.stroke();
        figure(you, 395, 432, 84, 24);
        name(t.you, 395, 340, true);
      },
    },
  ];
  list.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
  // Lettered sound drawn in the scene: Terradon's Zzz and Acorn's note.
  const sound = (text: string, x: number, y: number, fill: string, size: number, rot: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.font = `italic 900 ${size}px ${canvasBody()}`;
    g.textAlign = "center";
    g.lineJoin = "round";
    g.lineWidth = 5;
    g.strokeStyle = "#0d0d0f";
    g.strokeText(text, 0, 0);
    g.fillStyle = fill;
    g.fillText(text, 0, 0);
    g.restore();
  };
  sound("Zzz", 528, 412, "#f4ead5", 17, -0.16);
  sound("mm~", 790, 316, "#7fcf6a", 16, -0.12);

  // In the Plaza's place, under its HUD.
  document.getElementById("story-mock-css")?.remove();
  const style = document.createElement("style");
  style.id = "story-mock-css";
  style.textContent =
    CSS +
    `#account-profile, #hub-scenes, #pz-event, #pz-quests, #pz-treat, #pz-album-btn, #pz-interact { display: none !important; }`;
  document.head.append(style);
  document.querySelectorAll(".sr-scene, .sr-hud").forEach((e) => e.remove());
  plaza.after(c);
  // The Plaza's chat button sits where the region's name goes; a solo region has no chat.
  (document.elementFromPoint(218, 31)?.closest("button") as HTMLElement | null)?.style.setProperty("display", "none");
  // A region keeps Emote, Dash and Jump; gifts and the album are the Plaza's.
  const at = (x: number, y: number) =>
    `left:${(x * zoom).toFixed(1)}px;top:${(y * zoom).toFixed(1)}px`;
  const hud = document.createElement("div");
  hud.className = "sr-hud";
  hud.lang = lang;
  hud.innerHTML = `
    <div class="sr-top">
      <button type="button" class="sr-back">${t.back}</button>
      <div class="sr-plate"><small>${t.kicker}</small><b>${t.region}</b></div>
      <div class="sr-stars"><i></i>7 / 30</div>
    </div>
    <div class="sr-quest"><b>${t.quest}</b><span>${t.step}</span></div>
    <div class="sr-bubble" style="${at(500, 254)}"><span class="sr-who">${t.mayor}</span>${t.line}</div>
    <div class="sr-talk" id="sr-talk">${t.talk}</div>`;
  document.body.append(hud);
  // Where the Plaza puts its own interact button: left of Dash, on its line.
  const dash = document.getElementById("pz-dash")!.getBoundingClientRect();
  const talk = document.getElementById("sr-talk")!;
  talk.style.right = `${Math.round(window.innerWidth - dash.left + 14)}px`;
  talk.style.top = `${Math.round(dash.top + dash.height / 2 - 22)}px`;
  await document.fonts.ready;
}
