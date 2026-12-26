// The Shop's auras on one page, for aura-bench.spec.ts (README.md, "Auras"):
// each worn on the floors the game has (a fight, the Plaza, the menus), alone
// as on a Shop card, as a silhouette, on Low, under Reduce motion, and at
// moments of its turn. The real drawing code, through the canvas stand-in.
import type { CharacterId } from "@arena/shared";
import {
  creatureSvg,
  CREATURE_VIEWBOX,
  groundEllipse,
} from "../../apps/client/src/creature-design";
import { AURA_ART_SCALE } from "../../apps/client/src/aura-size";
import { footprintScale } from "../../apps/client/src/ground";
import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";
import { drawCollectionAura } from "../../apps/client/src/skins/collection-fx";

const [VX, VY, VW, VH] = CREATURE_VIEWBOX.split(" ").map(Number);
const FIGHT = 0.65,
  PLAZA = 18 / 48,
  MENU = 0.2;

interface Cell {
  name: string;
  floor: string;
  flat: number;
  /** The champion, and the side it is seen from; none for the aura alone. */
  who?: CharacterId;
  view?: "down" | "left" | "up";
  now?: number;
  low?: boolean;
  reduced?: boolean;
  /** Everything it draws in one tone. */
  silhouette?: boolean;
  px?: number;
}
const LIGHT = "#d9a066",
  DARK = "#4a4f74",
  STAGE = "#2b2440";

const CELLS: Cell[] = [
  { name: "fight, light", floor: LIGHT, flat: FIGHT, who: "voltkit" },
  {
    name: "fight, dark",
    floor: DARK,
    flat: FIGHT,
    who: "cindrake",
    view: "left",
    now: 2600,
  },
  {
    name: "Plaza, back",
    floor: "#8fae6b",
    flat: PLAZA,
    who: "auralynx",
    view: "up",
    now: 4100,
  },
  { name: "menus", floor: STAGE, flat: MENU, who: "voltkit" },
  { name: "card", floor: STAGE, flat: MENU, now: 1200 },
  { name: "silhouette", floor: "#fff", flat: FIGHT, silhouette: true },
  {
    name: "Low",
    floor: LIGHT,
    flat: FIGHT,
    who: "halcyra",
    low: true,
    now: 5200,
  },
  {
    name: "Reduce motion",
    floor: DARK,
    flat: FIGHT,
    who: "terradon",
    reduced: true,
  },
];
const TURN = [0, 1500, 3000, 4500, 6000, 7500];

function cell(aura: string, c: Cell) {
  const px = c.px ?? 1.05,
    w = Math.round(VW * px),
    h = Math.round((VH + 40) * px),
    box = document.createElement("div");
  box.className = "cell";
  box.style.cssText = `width:${w}px;height:${h}px;background:${c.floor}`;
  const who = c.who ?? "voltkit",
    ground = groundEllipse(who),
    size = AURA_ART_SCALE * footprintScale(who);
  const layer = () => {
    const canvas = document.createElement("canvas");
    canvas.width = w * 2;
    canvas.height = h * 2;
    if (c.silhouette) canvas.style.filter = "brightness(0)";
    const ctx = canvas.getContext("2d")!;
    ctx.scale(2 * px, 2 * px);
    ctx.translate(ground.cx - VX, ground.cy - VY);
    return { canvas, ctx };
  };
  const back = layer(),
    front = layer();
  if (c.who) {
    // The fighter's shadow and the ring that marks its team.
    back.ctx.fillStyle = "rgba(8,31,25,.45)";
    back.ctx.beginPath();
    back.ctx.ellipse(0, 0, 51, 51 * c.flat, 0, 0, 7);
    back.ctx.fill();
    if (c.flat === FIGHT) {
      back.ctx.strokeStyle = "rgba(110,175,240,.9)";
      back.ctx.lineWidth = 3;
      back.ctx.beginPath();
      back.ctx.ellipse(0, 0, 78, 78 * c.flat, 0, 0, 7);
      back.ctx.stroke();
    }
  }
  for (const { ctx } of [back, front]) ctx.scale(size, size);
  drawCollectionAura(
    canvasGraphics(back.ctx),
    aura,
    0,
    0,
    c.now ?? 900,
    !!c.reduced,
    canvasGraphics(front.ctx),
    c.flat,
    0,
    !c.low,
  );
  box.append(back.canvas);
  if (c.who) {
    const img = document.createElement("img");
    img.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(creatureSvg(c.who, c.view ?? "down"));
    img.style.cssText = `width:${w}px;height:${Math.round(VH * px)}px`;
    box.append(img);
  }
  box.append(front.canvas);
  const wrap = document.createElement("figure"),
    name = document.createElement("figcaption");
  name.textContent = c.name;
  wrap.append(box, name);
  return wrap;
}

(window as any).renderBench = (auras: string[]) => {
  document.body.innerHTML = "";
  for (const aura of auras) {
    const head = document.createElement("h2"),
      row = document.createElement("div"),
      turn = document.createElement("div");
    head.textContent = aura;
    row.className = turn.className = "row";
    row.append(...CELLS.map((c) => cell(aura, c)));
    turn.append(
      ...TURN.map((now) =>
        cell(aura, {
          name: `${now / 1000} s`,
          floor: LIGHT,
          flat: FIGHT,
          who: "voltkit",
          now,
        }),
      ),
      // About a phone's own size in a match.
      ...[LIGHT, DARK].map((floor) =>
        cell(aura, {
          name: "phone",
          floor,
          flat: FIGHT,
          who: "voltkit",
          px: 0.34,
        }),
      ),
    );
    document.body.append(head, row, turn);
  }
};
(window as any).benchReady = true;
