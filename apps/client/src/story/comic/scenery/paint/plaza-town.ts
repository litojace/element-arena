/**
 * What stands round the Plaza's square, seen from the south: its six
 * houses, trees, bushes and street lamps with their strings of bulbs. The
 * things themselves are the Plaza's own (hub-art/gfx.ts, painted by
 * plaza/paint/), so home looks like the home players walk about in.
 */
import {
  PLAZA_HOUSES,
  type PlazaHouseStyle,
} from "../../../../../../../packages/shared/src/plaza";
import { GFX, type Sprite } from "../../../../hub-art/gfx";
import { bush, canopy, pine, trunk } from "../../../../plaza/paint/greenery";
import { repaintProp } from "../../../../plaza/paint/props";
import { PLAZA_SCALE } from "../../../../plaza/plaza-surround";
import { bloom, castShade, css, hex, pen, type Ctx, type RGB } from "./brush";
import { onSquare, PLAZA_UNIT, type OnGround } from "./plaza-view";

type Leafy = "green" | "mint" | "autumn" | "cherry" | "lime" | "deep";
type Standing =
  | { kind: "house"; x: number; z: number; style: PlazaHouseStyle }
  | {
      kind: "tree";
      x: number;
      z: number;
      leaves: Leafy;
      seed: number;
      fruit?: string;
    }
  | { kind: "pine"; x: number; z: number; seed: number }
  | { kind: "bush"; x: number; z: number; of: string; seed: number; w: number }
  | { kind: "lamp"; x: number; z: number };

const house = (i: number, x: number, z: number): Standing => ({
  kind: "house",
  x,
  z,
  style: PLAZA_HOUSES[i].o,
});

/** The street behind the square and the green round it, far to near. */
const TOWN: readonly Standing[] = [
  { kind: "pine", x: -2620, z: 1900, seed: 41 },
  { kind: "tree", x: -2060, z: 1800, leaves: "mint", seed: 13 },
  { kind: "tree", x: -1130, z: 1850, leaves: "green", seed: 15 },
  { kind: "pine", x: -330, z: 1900, seed: 42 },
  { kind: "tree", x: 90, z: 1800, leaves: "cherry", seed: 18 },
  { kind: "pine", x: 520, z: 1900, seed: 19 },
  { kind: "tree", x: 1240, z: 1850, leaves: "autumn", seed: 21 },
  { kind: "tree", x: 2060, z: 1800, leaves: "lime", seed: 25 },
  { kind: "pine", x: 2640, z: 1900, seed: 11 },
  house(1, -1530, 1300),
  house(4, 1420, 1300),
  house(0, -2090, 960),
  house(2, -860, 1040),
  house(3, 800, 1040),
  house(5, 2030, 960),
  {
    kind: "tree",
    x: -2360,
    z: 900,
    leaves: "green",
    seed: 52,
    fruit: "#e8413a",
  },
  { kind: "tree", x: 2330, z: 900, leaves: "cherry", seed: 50 },
  { kind: "bush", x: -1420, z: 930, of: "flower", seed: 60, w: 58 },
  { kind: "bush", x: -1130, z: 930, of: "green", seed: 61, w: 66 },
  { kind: "bush", x: 1120, z: 930, of: "rose", seed: 32, w: 66 },
  { kind: "bush", x: 1400, z: 930, of: "flower", seed: 63, w: 62 },
  { kind: "tree", x: -1560, z: 240, leaves: "cherry", seed: 16 },
  { kind: "tree", x: 1580, z: 260, leaves: "green", seed: 22 },
  { kind: "bush", x: -1300, z: 120, of: "rose", seed: 3, w: 78 },
  { kind: "bush", x: 1330, z: 140, of: "flower", seed: 6, w: 78 },
  { kind: "lamp", x: -980, z: 330 },
  { kind: "lamp", x: 980, z: 330 },
  { kind: "lamp", x: -520, z: 830 },
  { kind: "lamp", x: 520, z: 830 },
];
export const LAMPS = TOWN.filter((t) => t.kind === "lamp");

const HOUSE_K = PLAZA_SCALE.house;
const LAMP_K = PLAZA_SCALE.lamp;
/** The lantern's middle over the lamp's foot, in the sprite's units. */
const LANTERN = 93;
const LAMPLIGHT: RGB = hex("#ffd58a");
const WINDOW: RGB = hex("#ffc873");

/** One of the Plaza's baked props, repainted in its look, its foot at `at`. */
function put(c: Ctx, sprite: Sprite, at: OnGround, k: number) {
  const u = at.s * PLAZA_UNIT * k;
  c.drawImage(
    repaintProp(sprite, GFX.R),
    at.x - sprite.ax * u,
    at.y - sprite.ay * u,
    sprite.w * u,
    sprite.h * u,
  );
}

const houseArt = (style: PlazaHouseStyle) =>
  GFX.house({
    ...style,
    hgt: PLAZA_SCALE.houseWall,
    doorH: PLAZA_SCALE.houseDoor,
  });

/** Draw in the Plaza's own units with `at` as the origin. */
function inPlazaUnits(c: Ctx, at: OnGround, draw: () => void) {
  const u = at.s * PLAZA_UNIT;
  c.save();
  c.translate(at.x, at.y);
  c.scale(u, u);
  draw();
  c.restore();
}

function stand(c: Ctx, t: Standing) {
  const at = onSquare(t.x, t.z);
  switch (t.kind) {
    case "house":
      return put(c, houseArt(t.style), at, HOUSE_K);
    case "lamp":
      return put(c, GFX.lamp(), at, LAMP_K);
    case "pine":
      return inPlazaUnits(c, at, () => pine(c, 96, t.seed));
    case "bush":
      return inPlazaUnits(c, at, () => bush(c, t.of, t.seed, t.w));
    case "tree":
      return inPlazaUnits(c, at, () => {
        trunk(c, 58, t.leaves === "cherry" || t.leaves === "lime" ? 1 : 0);
        c.translate(0, -44);
        canopy(c, t.leaves, 150, t.seed, t.fruit);
      });
  }
}

/** Half the width of the soft shade under each, in the Plaza's units. */
const SHADE: Record<Standing["kind"], number> = {
  house: 118,
  tree: 60,
  pine: 45,
  bush: 38,
  lamp: 13,
};

/** Everything that stands there, on its shade, far to near. */
export function town(c: Ctx) {
  castShade(c, (s) => {
    for (const t of TOWN) {
      const at = onSquare(t.x, t.z);
      const rx = SHADE[t.kind] * at.s * PLAZA_UNIT;
      s.beginPath();
      s.ellipse(at.x, at.y, rx, rx * 0.17, 0, 0, Math.PI * 2);
      s.fill();
    }
  });
  for (const t of TOWN) stand(c, t);
}

/** Where a lamp stands, and its lantern's middle over it. */
export const lantern = (t: { x: number; z: number }) => {
  const at = onSquare(t.x, t.z);
  return { ...at, top: at.y - LANTERN * LAMP_K * at.s * PLAZA_UNIT };
};

/** A bulb's colours on the strings, in turn. */
const BULBS: readonly RGB[] = ["#ffd76a", "#ff9f7a", "#8fd8ff", "#c9a4ff"].map(
  hex,
);

/** Strings of bulbs from lamp to lamp, hanging by their own weight. */
export function strings(c: Ctx) {
  const [nearW, nearE, farW, farE] = LAMPS.map(lantern);
  for (const [a, b, sag] of [
    [nearW, farW, 46],
    [farW, farE, 70],
    [farE, nearE, 46],
  ] as const) {
    const ay = a.top - 24 * a.s,
      by = b.top - 24 * b.s;
    const on = (u: number) => ({
      x: a.x + (b.x - a.x) * u,
      y: ay + (by - ay) * u + 4 * u * (1 - u) * sag,
    });
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const p = on(i / 40);
      if (i) c.lineTo(p.x, p.y);
      else c.moveTo(p.x, p.y);
    }
    c.strokeStyle = css([46, 34, 44], 0.75);
    c.lineWidth = pen(1.8);
    c.stroke();
    const n = Math.round(Math.hypot(b.x - a.x, by - ay) / 46);
    for (let i = 1; i < n; i++) {
      const p = on(i / n),
        col = BULBS[i % BULBS.length];
      bloom(c, p.x, p.y + 5, 17, 17, col, 0.5);
      c.beginPath();
      c.ellipse(p.x, p.y + 5, 3.4, 4.6, 0, 0, Math.PI * 2);
      c.fillStyle = css(col);
      c.fill();
    }
  }
}

/** Lit windows and lamps: over the evening, their light on the ground. */
export function eveningLights(c: Ctx) {
  for (const t of TOWN) {
    const at = onSquare(t.x, t.z);
    if (t.kind === "house") {
      const u = at.s * PLAZA_UNIT * HOUSE_K;
      for (const [x, y, w, h] of houseArt(t.style).win ?? []) {
        const [px, py] = [at.x + x * u, at.y + y * u];
        c.save();
        c.globalCompositeOperation = "soft-light";
        c.fillStyle = css(WINDOW, 0.95);
        c.fillRect(px, py, w * u, h * u);
        c.restore();
        c.fillStyle = css(WINDOW, 0.42);
        c.fillRect(px, py, w * u, h * u);
        bloom(
          c,
          px + (w * u) / 2,
          py + (h * u) / 2,
          w * u * 1.5,
          h * u * 1.4,
          WINDOW,
          0.34,
        );
      }
    }
    if (t.kind === "lamp") {
      const { top } = lantern(t);
      bloom(c, at.x, at.y + 6, 190 * at.s, 40 * at.s, LAMPLIGHT, 0.42);
      bloom(c, at.x, top, 120 * at.s, 120 * at.s, LAMPLIGHT, 0.4);
      bloom(c, at.x, top, 34 * at.s, 40 * at.s, [255, 246, 214], 0.85);
    }
  }
}
